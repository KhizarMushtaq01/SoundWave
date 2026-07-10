import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Activity from '../models/Activity.js';
import { sendWelcomeEmail } from '../utils/email.js';
import crypto from 'crypto';

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// Generic OAuth handler — called after passport authenticates
export const oauthCallback = async (provider, profile, done) => {
  try {
    const email = profile.emails?.[0]?.value;
    const displayName = profile.displayName || profile.name?.givenName || 'User';
    const avatar = profile.photos?.[0]?.value || '';
    const providerId = `${provider}_${profile.id}`;

    // Check existing by provider ID or email
    let user = await User.findOne({ $or: [{ [`${provider}Id`]: profile.id }, ...(email ? [{ email }] : [])] });

    if (!user) {
      // Create new user
      const username = `${provider}_${profile.id}`.slice(0, 30).replace(/[^a-z0-9_]/gi, '_');
      user = await User.create({
        username,
        email: email || `${providerId}@oauth.soundwave`,
        password: crypto.randomBytes(32).toString('hex'), // random unhashable password
        displayName,
        avatar,
        [`${provider}Id`]: profile.id,
        isVerified: true,
        role: 'user'
      });
      sendWelcomeEmail(user).catch(console.error);
      await Activity.create({ user: user._id, type: 'register' });
    } else {
      // Update avatar/name from provider if not customized
      if (!user[`${provider}Id`]) user[`${provider}Id`] = profile.id;
      if (avatar && !user.avatar) user.avatar = avatar;
      user.lastLogin = new Date();
      await user.save({ validateBeforeSave: false });
      await Activity.create({ user: user._id, type: 'login' });
    }

    return done(null, user);
  } catch (err) {
    return done(err, null);
  }
};

// After OAuth success — redirect to frontend with token
export const oauthSuccess = (req, res) => {
  const token = signToken(req.user._id);
  const user = JSON.stringify(req.user.toJSON());
  // Redirect to frontend with token in query param (frontend reads it and stores)
  res.redirect(`${process.env.CLIENT_URL}/oauth-callback?token=${token}&user=${encodeURIComponent(user)}`);
};

export const oauthFailure = (req, res) => {
  res.redirect(`${process.env.CLIENT_URL}/login?error=oauth_failed`);
};
