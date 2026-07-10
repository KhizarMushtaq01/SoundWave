import Song from '../models/Song.js';
import User from '../models/User.js';
import Activity from '../models/Activity.js';
import { sendSongApprovedEmail, sendSongRejectedEmail } from '../utils/email.js';
import path from 'path';

export const uploadSong = async (req, res) => {
  try {
    const { title, genre, tags, lyrics, isPublic, isExplicit, language, mood, bpm } = req.body;
    if (!req.files?.audio) return res.status(400).json({ error: 'Audio file required' });
    const audioUrl = `/uploads/songs/${req.files.audio[0].filename}`;
    const coverUrl = req.files?.cover ? `/uploads/covers/${req.files.cover[0].filename}` : '';
    const song = await Song.create({
      title, artist: req.user._id, artistName: req.user.displayName || req.user.username,
      audioFile: audioUrl, coverImage: coverUrl,
      genre: genre ? (Array.isArray(genre) ? genre : [genre]) : [],
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      lyrics, isPublic: isPublic !== 'false', isExplicit: isExplicit === 'true',
      language, mood, bpm: bpm ? Number(bpm) : undefined,
      fileSize: req.files.audio[0].size, format: path.extname(req.files.audio[0].originalname).slice(1)
    });
    await Activity.create({ user: req.user._id, type: 'song_upload', targetSong: song._id });
    res.status(201).json({ message: 'Song uploaded! Pending review.', song });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getSongs = async (req, res) => {
  try {
    const { genre, sort = '-plays', page = 1, limit = 20 } = req.query;
    const filter = { isPublic: true, isApproved: true };
    if (genre) filter.genre = genre;
    const songs = await Song.find(filter)
      .populate('artist', 'username displayName avatar')
      .sort(sort).skip((page - 1) * limit).limit(Number(limit));
    const total = await Song.countDocuments(filter);
    res.json({ songs, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getSong = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id).populate('artist', 'username displayName avatar bio followers');
    if (!song) return res.status(404).json({ error: 'Song not found' });
    res.json({ song });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const playSong = async (req, res) => {
  try {
    const song = await Song.findByIdAndUpdate(req.params.id, { $inc: { plays: 1 } }, { new: true });
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        $push: { recentlyPlayed: { $each: [{ song: song._id, playedAt: new Date() }], $position: 0, $slice: 50 } }
      });
      await Activity.create({ user: req.user._id, type: 'song_play', targetSong: song._id });
    }
    res.json({ plays: song.plays });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const likeSong = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const songId = req.params.id;
    const isLiked = user.likedSongs.includes(songId);
    if (isLiked) {
      user.likedSongs.pull(songId);
      await Song.findByIdAndUpdate(songId, { $inc: { likes: -1 } });
      await Activity.create({ user: req.user._id, type: 'song_unlike', targetSong: songId });
    } else {
      user.likedSongs.addToSet(songId);
      await Song.findByIdAndUpdate(songId, { $inc: { likes: 1 } });
      await Activity.create({ user: req.user._id, type: 'song_like', targetSong: songId });
    }
    await user.save({ validateBeforeSave: false });
    res.json({ liked: !isLiked });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateSong = async (req, res) => {
  try {
    const song = await Song.findOne({ _id: req.params.id, artist: req.user._id });
    if (!song) return res.status(404).json({ error: 'Song not found or not yours' });
    const allowed = ['title', 'genre', 'tags', 'lyrics', 'isPublic', 'isExplicit', 'language', 'mood'];
    allowed.forEach(f => { if (req.body[f] !== undefined) song[f] = req.body[f]; });
    if (req.file) song.coverImage = `/uploads/covers/${req.file.filename}`;
    await song.save();
    res.json({ message: 'Song updated', song });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteSong = async (req, res) => {
  try {
    const song = await Song.findOne({ _id: req.params.id, artist: req.user._id });
    if (!song) return res.status(404).json({ error: 'Song not found' });
    await song.deleteOne();
    res.json({ message: 'Song deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getArtistSongs = async (req, res) => {
  try {
    const filter = { artist: req.params.artistId };
    if (!req.query.all) { filter.isPublic = true; filter.isApproved = true; }
    const songs = await Song.find(filter).populate('artist', 'username displayName avatar').sort('-createdAt');
    res.json({ songs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getTrending = async (req, res) => {
  try {
    const songs = await Song.find({ isPublic: true, isApproved: true })
      .populate('artist', 'username displayName avatar')
      .sort('-plays').limit(20);
    res.json({ songs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getNewReleases = async (req, res) => {
  try {
    const songs = await Song.find({ isPublic: true, isApproved: true })
      .populate('artist', 'username displayName avatar')
      .sort('-createdAt').limit(20);
    res.json({ songs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
