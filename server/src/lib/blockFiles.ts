import type { BlockType, Prisma } from '@prisma/client';
import { z } from 'zod';
import { deleteFile } from './storage';

export const uploadPathSchema = z
  .string()
  .max(300)
  .regex(/^\/uploads\/[\w\-./]+$/, 'Недопустимый путь файла')
  .refine((p) => !p.includes('..'), 'Недопустимый путь файла');

export function getBlockFiles(type: BlockType, data: Prisma.JsonValue): string[] {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return [];

  if (type === 'image') {
    return typeof data.src === 'string' ? [data.src] : [];
  }

  if (type === 'gallery') {
    if (!Array.isArray(data.images)) return [];
    return data.images.flatMap((item) =>
      typeof item === 'object' && item !== null && !Array.isArray(item) && typeof item.src === 'string'
        ? [item.src]
        : [],
    );
  }

  return [];
}

export async function deleteFilesSafe(paths: string[]): Promise<void> {
  const results = await Promise.allSettled(paths.map((p) => deleteFile(p)));
  results.forEach((r, i) => {
    if (r.status === 'rejected') console.error(`Не удалось удалить файл ${paths[i]}:`, r.reason);
  });
}
