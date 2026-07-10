import { Router } from 'express';
import User from '../models/User.js';
import Song from '../models/Song.js';
const r = Router();
r.get('/', async (req, res) => {
  try {
    const artists = await User.find({ role: { $in: ['artist', 'admin'] } }).select('username displayName avatar bio followers').limit(20);
    res.json({ artists });
  } catch(err) { res.status(500).json({ error: err.message }); }
});
r.get('/:id', async (req, res) => {
  try {
    const artist = await User.findById(req.params.id).select('username displayName avatar bio followers following createdAt');
    if (!artist) return res.status(404).json({ error: 'Artist not found' });
    const songs = await Song.find({ artist: artist._id, isPublic: true, isApproved: true }).sort('-plays').limit(10);
    res.json({ artist, songs });
  } catch(err) { res.status(500).json({ error: err.message }); }
});
export default r;
