import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';
import { deleteFilesSafe, getBlockFiles, uploadPathSchema } from '../lib/blockFiles';

const router = Router();

router.use(requireAuth);

const caseFields = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Только латиница, цифры и дефисы'),
  title: z.string().trim().min(1).max(200),
  shortName: z
    .string()
    .trim()
    .max(60)
    .transform((value) => value || null)
    .nullable()
    .optional(),
  shortDescription: z.string().trim().min(1).max(500),
  coverImage: uploadPathSchema.nullable().optional(),
  year: z.number().int().min(1990).max(2100).nullable().optional(),
  role: z.string().trim().max(200).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  isPublished: z.boolean().default(false),
});

const createCaseSchema = caseFields.extend({
  tags: caseFields.shape.tags.default([]),
  isPublished: caseFields.shape.isPublished.default(false),
});

const updateCaseSchema = caseFields.partial().refine((data) => Object.keys(data).length > 0, {
  message: 'Нужно передать хотя бы одно поле',
});

const idParamSchema = z.coerce.number().int().positive();

const reorderSchema = z.object({
  ids: z
    .array(z.number().int().positive())
    .min(1)
    .refine((ids) => new Set(ids).size === ids.length, 'id не должен повторяться'),
});

const listSelect = {
  id: true,
  slug: true,
  title: true,
  shortName: true,
  shortDescription: true,
  coverImage: true,
  year: true,
  role: true,
  tags: true,
  order: true,
  isPublished: true,
  createdAt: true,
  updatedAt: true,
} as const;

function isPrismaError(e: unknown, code: string): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;
}

router.get('/', async (_req, res) => {
  const cases = await prisma.case.findMany({
    orderBy: { order: 'asc' },
    select: listSelect,
  });
  res.json(cases);
});

router.patch('/reorder', async (req, res) => {
  const parsed = reorderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Некорректные данные',
      details: parsed.error.flatten(),
    });
    return;
  }

  const { ids } = parsed.data;
  const existing = await prisma.case.findMany({ select: { id: true } });
  const sameSet = existing.length === ids.length && existing.every((c) => ids.includes(c.id));

  if (!sameSet) {
    res.status(400).json({ error: 'Список id не совпадает с набором кейсов' });
    return;
  }

  await prisma.$transaction(ids.map((id, index) => prisma.case.update({ where: { id }, data: { order: index } })));

  res.status(204).send();
});

router.get('/:id', async (req, res) => {
  const id = idParamSchema.safeParse(req.params.id);
  if (!id.success) {
    res.status(400).json({ error: 'Некорректный id' });
    return;
  }

  const found = await prisma.case.findUnique({
    where: { id: id.data },
    include: { blocks: { orderBy: { order: 'asc' } } },
  });

  if (!found) {
    res.status(404).json({ error: 'Кейс не найден' });
    return;
  }
  res.json(found);
});

router.post('/', async (req, res) => {
  const parsed = createCaseSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Некорректные данные',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const { _max } = await prisma.case.aggregate({ _max: { order: true } });
    const order = (_max.order ?? -1) + 1;

    const created = await prisma.case.create({
      data: { ...parsed.data, order },
    });
    res.status(201).json(created);
  } catch (e) {
    // P2002: нарушение unique (slug уже занят)
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      res.status(409).json({ error: 'Кейс с таким slug уже существует' });
      return;
    }
    throw e;
  }
});

router.patch('/:id', async (req, res) => {
  const id = idParamSchema.safeParse(req.params.id);
  if (!id.success) {
    res.status(400).json({ error: 'Некорректный id' });
    return;
  }

  const parsed = updateCaseSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Некорректные данные',
      details: parsed.error.flatten(),
    });

    return;
  }

  // Старая обложка нужна, чтобы удалить файл при замене или очистке
  const old = await prisma.case.findUnique({ where: { id: id.data }, select: { coverImage: true } });
  if (!old) {
    res.status(404).json({ error: 'Кейс не найден' });
    return;
  }

  try {
    const updated = await prisma.case.update({
      where: { id: id.data },
      data: parsed.data,
    });

    if (old.coverImage && old.coverImage !== updated.coverImage) {
      await deleteFilesSafe([old.coverImage]);
    }

    res.json(updated);
  } catch (e) {
    if (isPrismaError(e, 'P2025')) {
      res.status(404).json({ error: 'Кейс не найден' });
      return;
    }
    if (isPrismaError(e, 'P2002')) {
      res.status(409).json({ error: 'Кейс с таким slug уже существует' });
      return;
    }
    throw e;
  }
});

router.delete('/:id', async (req, res) => {
  const id = idParamSchema.safeParse(req.params.id);
  if (!id.success) {
    res.status(400).json({ error: 'Некорректный id' });
    return;
  }

  // Читаем блоки ДО удаления: cascade сотрёт их из БД вместе с кейсом
  const existing = await prisma.case.findUnique({
    where: { id: id.data },
    include: { blocks: true },
  });
  if (!existing) {
    res.status(404).json({ error: 'Кейс не найден' });
    return;
  }

  try {
    await prisma.case.delete({ where: { id: id.data } });
  } catch (e) {
    if (isPrismaError(e, 'P2025')) {
      res.status(404).json({ error: 'Кейс не найден' });
      return;
    }
    throw e;
  }

  const files = [existing.coverImage, ...existing.blocks.flatMap((b) => getBlockFiles(b.type, b.data))].filter(
    (p): p is string => Boolean(p),
  );
  await deleteFilesSafe(files);

  res.status(204).send();
});

export default router;
