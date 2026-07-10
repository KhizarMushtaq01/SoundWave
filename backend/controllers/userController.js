import User from '../models/User.js';
import Activity from '../models/Activity.js';
import Song from '../models/Song.js';
import { sendProfileUpdateEmail, sendAvatarChangedEmail, sendPremiumEmail } from '../utils/email.js';
import fs from 'fs';
import path from 'path';

export const getProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-loginHistory -emailVerificationToken -passwordResetToken')
      .populate('following', 'username displayName avatar')
      .populate('followers', 'username displayName avatar');
    if (!user) return res.status(404).json({ error: 'User not found' });
    const songs = await Song.find({ artist: user._id, isPublic: true, isApproved: true }).sort('-plays').limit(10);
    res.json({ user, songs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const allowed = ['displayName', 'bio', 'country', 'gender', 'dateOfBirth'];
    const changes = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) changes[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.user._id, changes, { new: true, runValidators: true });
    await Activity.create({ user: req.user._id, type: 'profile_update', metadata: changes });
    const changeLabels = {};
    if (changes.displayName) changeLabels['Display Name'] = changes.displayName;
    if (changes.bio) changeLabels['Bio'] = 'Updated';
    if (Object.keys(changeLabels).length) sendProfileUpdateEmail(user, changeLabels).catch(console.error);
    res.json({ message: 'Profile updated', user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image provided' });
    const user = await User.findById(req.user._id);
    // Delete old avatar
    if (user.avatar) {
      const oldPath = path.join('uploads', 'avatars', path.basename(user.avatar));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    user.avatar = avatarUrl;
    await user.save({ validateBeforeSave: false });
    await Activity.create({ user: req.user._id, type: 'avatar_change' });
    sendAvatarChangedEmail(user).catch(console.error);
    res.json({ message: 'Avatar updated', avatar: avatarUrl, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const followUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    if (targetId === req.user._id.toString()) return res.status(400).json({ error: "Can't follow yourself" });
    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ error: 'User not found' });
    const isFollowing = req.user.following.includes(targetId);
    if (isFollowing) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: targetId } });
      await User.findByIdAndUpdate(targetId, { $pull: { followers: req.user._id } });
      await Activity.create({ user: req.user._id, type: 'user_unfollow', targetUser: targetId });
      return res.json({ message: 'Unfollowed', following: false });
    } else {
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { following: targetId } });
      await User.findByIdAndUpdate(targetId, { $addToSet: { followers: req.user._id } });
      await Activity.create({ user: req.user._id, type: 'user_follow', targetUser: targetId });
      return res.json({ message: 'Followed', following: true });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getLikedSongs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({ path: 'likedSongs', populate: { path: 'artist', select: 'username displayName avatar' } });
    res.json({ songs: user.likedSongs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getRecentlyPlayed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({ path: 'recentlyPlayed.song', populate: { path: 'artist', select: 'username displayName avatar' } });
    res.json({ recentlyPlayed: user.recentlyPlayed.slice(0, 20) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const subscribePremium = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, {
      isPremium: true,
      premiumExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    }, { new: true });
    await Activity.create({ user: req.user._id, type: 'premium_subscribe' });
    sendPremiumEmail(user).catch(console.error);
    res.json({ message: 'Premium activated!', user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
