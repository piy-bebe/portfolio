import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';

export const casesRouter = Router();

const publicOrder: Prisma.CaseOrderByWithRelationInput[] = [{ order: 'asc' }, { id: 'asc' }];

casesRouter.get('/', async (_req, res) => {
  const cases = await prisma.case.findMany({
    where: { isPublished: true },
    orderBy: publicOrder,
    select: {
      id: true,
      slug: true,
      title: true,
      shortName: true,
      shortDescription: true,
      coverImage: true,
      year: true,
      tags: true,
    },
  });

  res.json(cases);
});

casesRouter.get('/:slug', async (req, res) => {
  const found = await prisma.case.findFirst({
    where: { slug: req.params.slug, isPublished: true },
    include: {
      blocks: { orderBy: { order: 'asc' } },
    },
  });

  if (!found) {
    res.status(404).json({ error: 'Case not found' });
    return;
  }

  const published = await prisma.case.findMany({
    where: { isPublished: true },
    orderBy: publicOrder,
    select: { slug: true, title: true },
  });

  const index = published.findIndex((item) => item.slug === found.slug);

  const nextCase = published.length > 1 ? published[(index + 1) % published.length] : null;

  res.json({ ...found, nextCase });
});
