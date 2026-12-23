import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';
import { deleteFilesSafe, getBlockFiles, uploadPathSchema } from '../lib/blockFiles';

const router = Router();
router.use(requireAuth);

const idSchema = z.coerce.number().int().positive();

const VIDEO_HOSTS = ['youtube.com', 'youtu.be', 'rutube.ru', 'vk.com', 'vk.ru', 'vkvideo.ru'];

function isAllowedVideoUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' && VIDEO_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`))
    );
  } catch {
    return false;
  }
}

const requiredText = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional();

const imageItem = z.object({
  src: uploadPathSchema,
  alt: optionalText(200),
});

const blockDataSchemas = {
  text: z.object({ body: requiredText(20000) }),
  heading: z.object({ text: requiredText(300) }),
  quote: z.object({ text: requiredText(2000), author: optionalText(200) }),
  video: z.object({
    url: z.string().trim().max(500).refine(isAllowedVideoUrl, 'Разрешены https-ссылки YouTube, RuTube, VK'),
    caption: optionalText(300),
  }),
  section: z.object({ title: requiredText(200), body: requiredText(20000) }),
  image: imageItem,
  gallery: z.object({ images: z.array(imageItem).max(30) }),
};

type EditableType = keyof typeof blockDataSchemas;

function isEditableType(value: string): value is EditableType {
  return value in blockDataSchemas;
}

const createBlockSchema = z.object({
  type: z.enum(['text', 'heading', 'quote', 'video', 'section', 'image', 'gallery']),
  data: z.unknown(),
});

const updateBlockSchema = z.object({ data: z.unknown() });

const reorderSchema = z.object({
  ids: z
    .array(z.number().int().positive())
    .min(1)
    .refine((ids) => new Set(ids).size === ids.length, 'id не должны повторяться'),
});

function isPrismaError(e: unknown, code: string): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;
}

router.post('/cases/:caseId/blocks', async (req, res) => {
  const caseId = idSchema.safeParse(req.params.caseId);
  if (!caseId.success) {
    res.status(400).json({ error: 'Некорректный id кейса' });
    return;
  }

  const parsed = createBlockSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Некорректные данные', details: parsed.error.flatten() });
    return;
  }

  const data = blockDataSchemas[parsed.data.type].safeParse(parsed.data.data);
  if (!data.success) {
    res.status(400).json({ error: 'Некорректные данные блока', details: data.error.flatten() });
    return;
  }

  try {
    const { _max } = await prisma.caseBlock.aggregate({
      where: { caseId: caseId.data },
      _max: { order: true },
    });

    const created = await prisma.caseBlock.create({
      data: {
        caseId: caseId.data,
        type: parsed.data.type,
        data: data.data as Prisma.InputJsonObject,
        order: (_max.order ?? -1) + 1,
      },
    });
    res.status(201).json(created);
  } catch (e) {
    if (isPrismaError(e, 'P2003')) {
      res.status(404).json({ error: 'Кейс не найден' });
      return;
    }
    throw e;
  }
});

router.patch('/cases/:caseId/blocks/reorder', async (req, res) => {
  const caseId = idSchema.safeParse(req.params.caseId);
  if (!caseId.success) {
    res.status(400).json({ error: 'Некорректный id кейса' });
    return;
  }

  const parsed = reorderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Некорректные данные', details: parsed.error.flatten() });
    return;
  }
  const { ids } = parsed.data;

  const existing = await prisma.caseBlock.findMany({
    where: { caseId: caseId.data },
    select: { id: true },
  });
  const sameSet = existing.length === ids.length && existing.every((b) => ids.includes(b.id));
  if (!sameSet) {
    res.status(400).json({ error: 'Список id не совпадает с блоками кейса' });
    return;
  }

  await prisma.$transaction(
    ids.map((id, index) => prisma.caseBlock.update({ where: { id }, data: { order: index } })),
  );
  res.status(204).send();
});

router.patch('/blocks/:blockId', async (req, res) => {
  const blockId = idSchema.safeParse(req.params.blockId);
  if (!blockId.success) {
    res.status(400).json({ error: 'Некорректный id блока' });
    return;
  }

  const parsed = updateBlockSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Некорректные данные', details: parsed.error.flatten() });
    return;
  }

  const block = await prisma.caseBlock.findUnique({ where: { id: blockId.data } });
  if (!block) {
    res.status(404).json({ error: 'Блок не найден' });
    return;
  }
  if (!isEditableType(block.type)) {
    res.status(400).json({ error: `Тип ${block.type} пока не поддерживается` });
    return;
  }

  const data = blockDataSchemas[block.type].safeParse(parsed.data.data);
  if (!data.success) {
    res.status(400).json({ error: 'Некорректные данные блока', details: data.error.flatten() });
    return;
  }

  const updated = await prisma.caseBlock.update({
    where: { id: block.id },
    data: { data: data.data as Prisma.InputJsonObject },
  });

  // Файлы, которых в новых данных больше нет (замена картинки, удаление из галереи)
  const before = getBlockFiles(block.type, block.data);
  const after = new Set(getBlockFiles(updated.type, updated.data));
  await deleteFilesSafe(before.filter((p) => !after.has(p)));

  res.json(updated);
});

router.delete('/blocks/:blockId', async (req, res) => {
  const blockId = idSchema.safeParse(req.params.blockId);
  if (!blockId.success) {
    res.status(400).json({ error: 'Некорректный id блока' });
    return;
  }

  try {
    // delete возвращает удалённую запись, отдельный findUnique не нужен
    const deleted = await prisma.caseBlock.delete({ where: { id: blockId.data } });
    await deleteFilesSafe(getBlockFiles(deleted.type, deleted.data));
    res.status(204).send();
  } catch (e) {
    if (isPrismaError(e, 'P2025')) {
      res.status(404).json({ error: 'Блок не найден' });
      return;
    }
    throw e;
  }
});

export default router;
