import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadBase = path.join(__dirname, '..', 'uploads');

const storage = (folder) => multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(uploadBase, folder);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random()*1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  }
});

const audioFilter = (req, file, cb) => {
  const allowed = /mp3|wav|flac|aac|ogg|m4a/;
  allowed.test(path.extname(file.originalname).toLowerCase())
    ? cb(null, true) : cb(new Error('Only audio files are allowed'));
};

const imageFilter = (req, file, cb) => {
  const allowed = /jpg|jpeg|png|webp|gif/;
  allowed.test(path.extname(file.originalname).toLowerCase())
    ? cb(null, true) : cb(new Error('Only image files are allowed'));
};

export const uploadSong = multer({ storage: storage('songs'), fileFilter: audioFilter, limits: { fileSize: 50 * 1024 * 1024 } });
export const uploadCover = multer({ storage: storage('covers'), fileFilter: imageFilter, limits: { fileSize: 10 * 1024 * 1024 } });
export const uploadAvatar = multer({ storage: storage('avatars'), fileFilter: imageFilter, limits: { fileSize: 5 * 1024 * 1024 } });
export const uploadSongWithCover = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const folder = file.fieldname === 'audio' ? 'songs' : 'covers';
      const dir = path.join(uploadBase, folder);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random()*1e9)}`;
      cb(null, `${unique}${path.extname(file.originalname)}`);
    }
  }),
  limits: { fileSize: 50 * 1024 * 1024 }
});
