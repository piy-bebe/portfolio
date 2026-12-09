import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import { requireAuth } from '../middleware/requireAuth';
import { saveImage } from '../lib/storage';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const MAX_SIZE = 10 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_MIME.has(file.mimetype) && ALLOWED_EXT.has(ext)) {
      cb(null, true);
    } else {
      cb(new Error('INVALID_TYPE'));
    }
  },
});

const router = Router();

router.use(requireAuth);

router.post('/', (req, res) => {
  upload.single('file')(req, res, async (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'Файл больше 10 МБ' });
      }
      return res.status(400).json({ error: 'Ошибка загрузки' });
    }
    if (err instanceof Error && err.message === 'INVALID_TYPE') {
      return res.status(400).json({ error: 'Разрешены jpeg, png, webp, gif' });
    }
    if (err) return res.status(500).json({ error: 'Ошибка сервера' });

    if (!req.file) {
      return res.status(400).json({ error: 'Поле file обязательно' });
    }

    try {
      const filePath = await saveImage(req.file.buffer);
      return res.status(201).json({ path: filePath });
    } catch {
      return res.status(400).json({ error: 'Файл не является изображением' });
    }
  });
});

export default router;
