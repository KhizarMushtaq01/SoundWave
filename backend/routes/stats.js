import { Router } from 'express';
import Song from '../models/Song.js';
import User from '../models/User.js';
import Activity from '../models/Activity.js';
import { protect } from '../middleware/auth.js';
const r = Router();
r.get('/artist', protect, async (req, res) => {
  try {
    const songs = await Song.find({ artist: req.user._id });
    const totalPlays = songs.reduce((a, s) => a + s.plays, 0);
    const totalLikes = songs.reduce((a, s) => a + s.likes, 0);
    const user = await User.findById(req.user._id).select('followers following');
    const recentActivity = await Activity.find({ user: req.user._id }).sort('-createdAt').limit(10);
    res.json({
      totalSongs: songs.length,
      totalPlays,
      totalLikes,
      followers: user.followers.length,
      following: user.following.length,
      topSongs: songs.sort((a, b) => b.plays - a.plays).slice(0, 5),
      recentActivity
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
export default r;
