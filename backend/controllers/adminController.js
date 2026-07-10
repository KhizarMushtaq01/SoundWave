import User from '../models/User.js';
import Song from '../models/Song.js';
import Album from '../models/Album.js';
import Playlist from '../models/Playlist.js';
import Activity from '../models/Activity.js';
import { sendSongApprovedEmail, sendSongRejectedEmail } from '../utils/email.js';

export const getDashboard = async (req, res) => {
  try {
    const [users, songs, albums, playlists, pendingSongs, recentActivity] = await Promise.all([
      User.countDocuments(),
      Song.countDocuments(),
      Album.countDocuments(),
      Playlist.countDocuments(),
      Song.countDocuments({ isApproved: false }),
      Activity.find().populate('user', 'username displayName avatar').sort('-createdAt').limit(20)
    ]);
    const premiumUsers = await User.countDocuments({ isPremium: true });
    const newUsersToday = await User.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } });
    const topSongs = await Song.find({ isApproved: true }).sort('-plays').limit(10).populate('artist', 'username displayName');
    res.json({ stats: { users, songs, albums, playlists, pendingSongs, premiumUsers, newUsersToday }, recentActivity, topSongs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) filter.$or = [{ username: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }, { displayName: new RegExp(search, 'i') }];
    const users = await User.find(filter).sort('-createdAt').skip((page-1)*limit).limit(Number(limit));
    const total = await User.countDocuments(filter);
    res.json({ users, total, pages: Math.ceil(total/limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { role, isActive, isPremium } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role, isActive, isPremium }, { new: true });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User updated', user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) return res.status(400).json({ error: "Can't delete yourself" });
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getPendingSongs = async (req, res) => {
  try {
    const songs = await Song.find({ isApproved: false })
      .populate('artist', 'username displayName avatar email').sort('-createdAt');
    res.json({ songs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const approveSong = async (req, res) => {
  try {
    const song = await Song.findByIdAndUpdate(req.params.id, { isApproved: true, approvedBy: req.user._id, approvedAt: new Date() }, { new: true }).populate('artist');
    if (!song) return res.status(404).json({ error: 'Song not found' });
    sendSongApprovedEmail(song.artist, song).catch(console.error);
    res.json({ message: 'Song approved', song });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const rejectSong = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id).populate('artist');
    if (!song) return res.status(404).json({ error: 'Song not found' });
    sendSongRejectedEmail(song.artist, song, req.body.reason).catch(console.error);
    await song.deleteOne();
    res.json({ message: 'Song rejected and removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAllSongs = async (req, res) => {
  try {
    const { page = 1, limit = 20, approved, search } = req.query;
    const filter = {};
    if (approved !== undefined) filter.isApproved = approved === 'true';
    if (search) filter.$text = { $search: search };
    const songs = await Song.find(filter).populate('artist', 'username displayName').sort('-createdAt').skip((page-1)*limit).limit(Number(limit));
    const total = await Song.countDocuments(filter);
    res.json({ songs, total, pages: Math.ceil(total/limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const featurePlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findByIdAndUpdate(req.params.id, { isFeatured: req.body.featured }, { new: true });
    res.json({ message: 'Playlist updated', playlist });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getActivityLog = async (req, res) => {
  try {
    const { page = 1, limit = 50, type } = req.query;
    const filter = type ? { type } : {};
    const activities = await Activity.find(filter)
      .populate('user', 'username displayName avatar')
      .populate('targetSong', 'title')
      .populate('targetPlaylist', 'name')
      .sort('-createdAt').skip((page-1)*limit).limit(Number(limit));
    const total = await Activity.countDocuments(filter);
    res.json({ activities, total, pages: Math.ceil(total/limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
