import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

// Весь роутер закрыт: любой эндпоинт ниже требует валидную cookie
router.use(requireAuth);

const createCaseSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Только латиница, цифры и дефисы'),
  title: z.string().trim().min(1).max(200),
  shortDescription: z.string().trim().min(1).max(500),
  coverImage: z
    .string()
    .max(500)
    .regex(/^\/uploads\//, 'Путь должен начинаться с /uploads/')
    .nullable()
    .optional(),
  year: z.number().int().min(1990).max(2100).nullable().optional(),
  role: z.string().trim().max(200).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  isPublished: z.boolean().default(false),
});

// GET /api/admin/cases: все кейсы, включая черновики
router.get('/', async (_req, res) => {
  const cases = await prisma.case.findMany({
    orderBy: { order: 'asc' },
    select: {
      id: true,
      slug: true,
      title: true,
      shortDescription: true,
      coverImage: true,
      year: true,
      role: true,
      tags: true,
      order: true,
      isPublished: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  res.json(cases);
});

// POST /api/admin/cases: создать кейс (в конец списка)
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

export default router;
