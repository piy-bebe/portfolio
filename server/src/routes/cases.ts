import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const casesRouter = Router();

casesRouter.get('/', async (_req, res) => {
  const cases = await prisma.case.findMany({
    where: { isPublished: true },
    orderBy: { order: 'asc' },
    select: {
      id: true,
      slug: true,
      title: true,
      shortDescription: true,
      coverImage: true,
      year: true,
      tags: true,
    },
  });

  res.json(cases);
});
