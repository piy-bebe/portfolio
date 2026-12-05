import fs from 'node:fs/promises';
import path from 'node:path';

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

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
