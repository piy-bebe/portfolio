import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.case.deleteMany();

  await prisma.case.create({
    data: {
      slug: 'vasilinciaga',
      title: 'Интернет-магазин Vasilinciaga',
      shortDescription: 'Интернет-магазин российского бренда уличной одежды',
      year: 2025,
      role: 'Продуктовый дизайнер',
      tags: ['e-commerce', 'web'],
      order: 1,
      isPublished: true,
      blocks: {
        create: [
          {
            type: 'video',
            order: 1,
            data: { url: 'https://rutube.ru/video/example/', caption: 'Рассказываю про продукт' },
          },
          {
            type: 'section',
            order: 2,
            data: { title: 'описание проекта', body: 'Vasilinciaga: российский бренд одежды и аксессуаров.' },
          },
          {
            type: 'section',
            order: 3,
            data: { title: 'моя роль', body: 'Продумываю путь пользователя от главной до оформления заказа.' },
          },
        ],
      },
    },
  });

  await prisma.case.create({
    data: {
      slug: 'monet',
      title: 'Лендинг Monet',
      shortDescription: 'Лендинг для сервиса Monet',
      year: 2025,
      tags: ['landing'],
      order: 2,
      isPublished: true,
    },
  });

  await prisma.case.create({
    data: {
      slug: 'draft-case',
      title: 'Черновик (скрытый кейс)',
      shortDescription: 'Этот кейс не должен попасть в публичное API',
      order: 3,
      isPublished: false,
    },
  });
}

main()
  .then(() => console.log('Seed done'))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
