import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import Activity from '../models/Activity.js';
import {
  sendWelcomeEmail, sendLoginNotification,
  sendPasswordResetEmail, sendPasswordChangedEmail
} from '../utils/email.js';

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

export const register = async (req, res) => {
  try {
    const { username, email, password, displayName, dateOfBirth, country, gender } = req.body;
    if (!username || !email || !password) return res.status(400).json({ error: 'Username, email and password required' });
    if (await User.findOne({ $or: [{ email }, { username }] }))
      return res.status(409).json({ error: 'Email or username already taken' });
    const user = await User.create({ username, email, password, displayName: displayName || username, dateOfBirth, country, gender });
    const token = signToken(user._id);
    await Activity.create({ user: user._id, type: 'register', ip: req.ip, userAgent: req.headers['user-agent'] });
    sendWelcomeEmail(user).catch(console.error);
    res.status(201).json({ message: 'Account created successfully', token, user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const user = await User.findOne({ email }).select('+password');
    if (!user || !await user.comparePassword(password))
      return res.status(401).json({ error: 'Invalid email or password' });
    if (!user.isActive) return res.status(403).json({ error: 'Account deactivated. Contact support.' });
    user.lastLogin = new Date();
    user.loginHistory = [{ ip: req.ip, device: req.headers['user-agent']?.substring(0,100) }, ...(user.loginHistory || [])].slice(0,10);
    await user.save({ validateBeforeSave: false });
    const token = signToken(user._id);
    await Activity.create({ user: user._id, type: 'login', ip: req.ip, userAgent: req.headers['user-agent'] });
    sendLoginNotification(user, req.ip, req.headers['user-agent']?.substring(0,80)).catch(console.error);
    const userObj = user.toJSON();
    res.json({ message: 'Login successful', token, user: userObj });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id).populate('following', 'username displayName avatar').populate('followers', 'username displayName avatar');
  res.json({ user });
};

export const forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ error: 'No account with that email' });
    const token = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex');
    user.passwordResetExpiry = Date.now() + 3600000;
    await user.save({ validateBeforeSave: false });
    await sendPasswordResetEmail(user, token);
    res.json({ message: 'Password reset link sent to your email' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({ passwordResetToken: hashedToken, passwordResetExpiry: { $gt: Date.now() } });
    if (!user) return res.status(400).json({ error: 'Invalid or expired reset token' });
    user.password = req.body.password;
    user.passwordResetToken = undefined;
    user.passwordResetExpiry = undefined;
    await user.save();
    sendPasswordChangedEmail(user).catch(console.error);
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!await user.comparePassword(currentPassword))
      return res.status(401).json({ error: 'Current password incorrect' });
    user.password = newPassword;
    await user.save();
    sendPasswordChangedEmail(user).catch(console.error);
    await Activity.create({ user: user._id, type: 'password_change' });
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
