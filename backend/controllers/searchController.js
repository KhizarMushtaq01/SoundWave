import Song from '../models/Song.js';
import User from '../models/User.js';
import Playlist from '../models/Playlist.js';
import Album from '../models/Album.js';

export const search = async (req, res) => {
  try {
    const { q, type = 'all', limit = 10 } = req.query;
    if (!q || q.trim().length < 1) return res.json({ songs: [], artists: [], playlists: [], albums: [] });
    const regex = new RegExp(q, 'i');
    const lim = Number(limit);
    const results = {};
    if (type === 'all' || type === 'songs')
      results.songs = await Song.find({ $or: [{ title: regex }, { artistName: regex }, { tags: regex }], isPublic: true, isApproved: true })
        .populate('artist', 'username displayName avatar').limit(lim);
    if (type === 'all' || type === 'artists')
      results.artists = await User.find({ $or: [{ username: regex }, { displayName: regex }], role: { $in: ['artist', 'admin'] } })
        .select('username displayName avatar bio followers').limit(lim);
    if (type === 'all' || type === 'playlists')
      results.playlists = await Playlist.find({ name: regex, isPublic: true })
        .populate('owner', 'username displayName avatar').limit(lim);
    if (type === 'all' || type === 'albums')
      results.albums = await Album.find({ $or: [{ title: regex }, { artistName: regex }], isPublic: true, isApproved: true })
        .populate('artist', 'username displayName avatar').limit(lim);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
