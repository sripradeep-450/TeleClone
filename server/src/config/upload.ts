import multer from 'multer';
import { Request } from 'express';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';

const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_MEDIA_MIME = [
  ...ALLOWED_IMAGE_MIME,
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/webm',
  'audio/mp4',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/zip',
  'text/plain',
  'text/csv',
];

const maxBytes = env.maxFileSizeMb * 1024 * 1024;

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter(_req: Request, file, cb) {
    if (!ALLOWED_IMAGE_MIME.includes(file.mimetype)) {
      cb(new ApiError(400, 'Only JPEG, PNG, WEBP, and GIF images are allowed'));
      return;
    }
    cb(null, true);
  },
});

export const attachmentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxBytes, files: 10 },
  fileFilter(_req: Request, file, cb) {
    if (!ALLOWED_MEDIA_MIME.includes(file.mimetype)) {
      cb(new ApiError(400, `Unsupported file type: ${file.mimetype}`));
      return;
    }
    cb(null, true);
  },
});
