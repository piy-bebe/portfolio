import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

const MAX_WIDTH = 2000;
export async function saveImage(buffer: Buffer, folder = 'cases'): Promise<string> {
  const fileName = `${randomUUID()}.webp`;
  const dir = path.join(UPLOADS_DIR, folder);
  await fs.mkdir(dir, { recursive: true });

  const output = await sharp(buffer, { animated: true })
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  await fs.writeFile(path.join(dir, fileName), output);
  return `/uploads/${folder}/${fileName}`;
}

export async function deleteFile(relativePath: string): Promise<void> {
  const withoutPrefix = relativePath.replace(/^\/uploads\//, '');
  const fullPath = path.resolve(UPLOADS_DIR, withoutPrefix);

  if (!fullPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error(`Недопустимый путь файла: ${relativePath}`);
  }

  try {
    await fs.unlink(fullPath);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
  }
}
