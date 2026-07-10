import { Router } from 'express';
import Album from '../models/Album.js';
import { protect } from '../middleware/auth.js';
import { uploadCover } from '../middleware/upload.js';
const r = Router();
r.get('/', async (req, res) => {
  try {
    const albums = await Album.find({ isPublic: true, isApproved: true }).populate('artist','username displayName avatar').sort('-createdAt').limit(20);
    res.json({ albums });
  } catch(err) { res.status(500).json({ error: err.message }); }
});
r.get('/:id', async (req, res) => {
  try {
    const album = await Album.findById(req.params.id).populate('artist','username displayName avatar bio').populate({ path:'songs', populate:{ path:'artist', select:'username displayName' } });
    if (!album) return res.status(404).json({ error: 'Album not found' });
    res.json({ album });
  } catch(err) { res.status(500).json({ error: err.message }); }
});
r.post('/', protect, uploadCover.single('cover'), async (req, res) => {
  try {
    const album = await Album.create({ ...req.body, artist: req.user._id, artistName: req.user.displayName || req.user.username, coverImage: req.file ? `/uploads/covers/${req.file.filename}` : '' });
    res.status(201).json({ message: 'Album created', album });
  } catch (err) { res.status(400).json({ error: err.message }); }
});
export default r;
