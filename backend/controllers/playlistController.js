import Playlist from '../models/Playlist.js';
import Song from '../models/Song.js';
import Activity from '../models/Activity.js';

export const createPlaylist = async (req, res) => {
  try {
    const { name, description, isPublic, tags } = req.body;
    const playlist = await Playlist.create({
      name, description, isPublic: isPublic !== false, tags,
      owner: req.user._id, ownerName: req.user.displayName || req.user.username,
      coverImage: req.file ? `/uploads/covers/${req.file.filename}` : ''
    });
    await Activity.create({ user: req.user._id, type: 'playlist_create', targetPlaylist: playlist._id });
    res.status(201).json({ message: 'Playlist created', playlist });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find({ isPublic: true })
      .populate('owner', 'username displayName avatar')
      .sort('-followerCount').limit(30);
    res.json({ playlists });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getPlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
      .populate('owner', 'username displayName avatar')
      .populate({ path: 'songs.song', populate: { path: 'artist', select: 'username displayName avatar' } });
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' });
    if (!playlist.isPublic && playlist.owner._id.toString() !== req.user?._id?.toString())
      return res.status(403).json({ error: 'Private playlist' });
    res.json({ playlist });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addToPlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findOne({ _id: req.params.id, owner: req.user._id });
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' });
    const { songId } = req.body;
    const exists = playlist.songs.find(s => s.song?.toString() === songId);
    if (exists) return res.status(409).json({ error: 'Song already in playlist' });
    const song = await Song.findById(songId);
    if (!song) return res.status(404).json({ error: 'Song not found' });
    playlist.songs.push({ song: songId, addedBy: req.user._id });
    playlist.totalDuration += song.duration || 0;
    await playlist.save();
    res.json({ message: 'Song added', playlist });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const removeFromPlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findOne({ _id: req.params.id, owner: req.user._id });
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' });
    playlist.songs = playlist.songs.filter(s => s.song?.toString() !== req.params.songId);
    await playlist.save();
    res.json({ message: 'Song removed', playlist });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const followPlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' });
    const isFollowing = playlist.followers.includes(req.user._id);
    if (isFollowing) {
      playlist.followers.pull(req.user._id);
      playlist.followerCount = Math.max(0, playlist.followerCount - 1);
      await Activity.create({ user: req.user._id, type: 'playlist_unfollow', targetPlaylist: playlist._id });
    } else {
      playlist.followers.addToSet(req.user._id);
      playlist.followerCount += 1;
      await Activity.create({ user: req.user._id, type: 'playlist_follow', targetPlaylist: playlist._id });
    }
    await playlist.save();
    res.json({ following: !isFollowing, followerCount: playlist.followerCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getUserPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find({ owner: req.user._id }).sort('-updatedAt');
    res.json({ playlists });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updatePlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { ...req.body, ...(req.file && { coverImage: `/uploads/covers/${req.file.filename}` }) },
      { new: true }
    );
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' });
    res.json({ message: 'Playlist updated', playlist });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deletePlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' });
    res.json({ message: 'Playlist deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getFeatured = async (req, res) => {
  try {
    const playlists = await Playlist.find({ isPublic: true, isFeatured: true })
      .populate('owner', 'username displayName avatar').limit(10);
    res.json({ playlists });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
