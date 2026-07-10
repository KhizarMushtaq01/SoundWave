import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

const emailTemplate = (content, title) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Helvetica Neue', Arial, sans-serif; background: #0a0a0a; color: #ffffff; }
    .wrapper { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .header { text-align: center; margin-bottom: 40px; }
    .logo { font-size: 28px; font-weight: 900; letter-spacing: -1px; }
    .logo span { color: #1DB954; }
    .card { background: #1E1E1E; border-radius: 16px; padding: 40px; border: 1px solid #333; }
    .card h1 { font-size: 24px; margin-bottom: 16px; color: #fff; }
    .card p { color: #B3B3B3; line-height: 1.6; margin-bottom: 16px; }
    .btn { display: inline-block; background: #1DB954; color: #000 !important; text-decoration: none; padding: 14px 32px; border-radius: 100px; font-weight: 700; font-size: 14px; letter-spacing: 0.5px; margin: 16px 0; }
    .code { background: #282828; border: 1px solid #444; border-radius: 8px; padding: 16px; font-size: 32px; font-weight: 900; letter-spacing: 8px; text-align: center; color: #1DB954; margin: 20px 0; font-family: monospace; }
    .divider { border: none; border-top: 1px solid #333; margin: 24px 0; }
    .footer { text-align: center; margin-top: 32px; color: #555; font-size: 12px; }
    .warning { background: #2a1a1a; border: 1px solid #ff4444; border-radius: 8px; padding: 12px 16px; color: #ff6b6b; font-size: 13px; margin-top: 16px; }
    .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #2a2a2a; }
    .info-label { color: #666; font-size: 13px; }
    .info-value { color: #fff; font-size: 13px; font-weight: 500; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <div class="logo">Sound<span>Wave</span></div>
    </div>
    <div class="card">
      ${content}
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} SoundWave. All rights reserved.</p>
      <p style="margin-top:8px">This email was sent to you because you have an account on SoundWave.</p>
    </div>
  </div>
</body>
</html>
`;

export const sendWelcomeEmail = async (user) => {
  const content = `
    <h1>Welcome to SoundWave! 🎵</h1>
    <p>Hey <strong>${user.displayName || user.username}</strong>, we're thrilled to have you join the SoundWave community!</p>
    <p>Start exploring millions of tracks, create playlists, and discover new artists from around the world.</p>
    <a href="${process.env.CLIENT_URL}/home" class="btn">Start Listening</a>
    <hr class="divider">
    <p style="font-size:13px">Your account has been created with the email: <strong>${user.email}</strong></p>
  `;
  await sendEmail(user.email, 'Welcome to SoundWave! 🎵', emailTemplate(content, 'Welcome'));
};

export const sendLoginNotification = async (user, ip, device) => {
  const content = `
    <h1>New Sign-In Detected</h1>
    <p>Hello <strong>${user.displayName || user.username}</strong>, we noticed a new sign-in to your account.</p>
    <div style="margin:20px 0">
      <div class="info-row"><span class="info-label">Time</span><span class="info-value">${new Date().toUTCString()}</span></div>
      <div class="info-row"><span class="info-label">IP Address</span><span class="info-value">${ip || 'Unknown'}</span></div>
      <div class="info-row"><span class="info-label">Device</span><span class="info-value">${device || 'Unknown'}</span></div>
    </div>
    <div class="warning">⚠️ If this wasn't you, please change your password immediately and contact support.</div>
    <a href="${process.env.CLIENT_URL}/settings/security" class="btn">Secure My Account</a>
  `;
  await sendEmail(user.email, 'New sign-in to your SoundWave account', emailTemplate(content, 'Sign-In Alert'));
};

export const sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  const content = `
    <h1>Reset Your Password</h1>
    <p>Hello <strong>${user.displayName || user.username}</strong>, we received a request to reset your SoundWave password.</p>
    <p>Click the button below to create a new password. This link expires in <strong>1 hour</strong>.</p>
    <a href="${resetUrl}" class="btn">Reset Password</a>
    <hr class="divider">
    <div class="warning">⚠️ If you didn't request a password reset, ignore this email. Your password won't change.</div>
  `;
  await sendEmail(user.email, 'Reset your SoundWave password', emailTemplate(content, 'Password Reset'));
};

export const sendPasswordChangedEmail = async (user) => {
  const content = `
    <h1>Password Changed Successfully</h1>
    <p>Hello <strong>${user.displayName || user.username}</strong>, your SoundWave password has been changed successfully.</p>
    <div style="margin:20px 0">
      <div class="info-row"><span class="info-label">Changed At</span><span class="info-value">${new Date().toUTCString()}</span></div>
      <div class="info-row"><span class="info-label">Account</span><span class="info-value">${user.email}</span></div>
    </div>
    <div class="warning">⚠️ If you didn't make this change, please contact support immediately.</div>
    <a href="${process.env.CLIENT_URL}/support" class="btn">Contact Support</a>
  `;
  await sendEmail(user.email, 'Your SoundWave password was changed', emailTemplate(content, 'Password Changed'));
};

export const sendProfileUpdateEmail = async (user, changes) => {
  const changeList = Object.entries(changes).map(([k, v]) => 
    `<div class="info-row"><span class="info-label">${k}</span><span class="info-value">${v}</span></div>`
  ).join('');
  const content = `
    <h1>Profile Updated</h1>
    <p>Hello <strong>${user.displayName || user.username}</strong>, your profile has been updated.</p>
    <div style="margin:20px 0">${changeList}</div>
    <p style="color:#B3B3B3;font-size:13px">Changed on ${new Date().toUTCString()}</p>
    <div class="warning">⚠️ If you didn't make these changes, secure your account immediately.</div>
  `;
  await sendEmail(user.email, 'SoundWave profile updated', emailTemplate(content, 'Profile Updated'));
};

export const sendAvatarChangedEmail = async (user) => {
  const content = `
    <h1>Profile Picture Updated</h1>
    <p>Hello <strong>${user.displayName || user.username}</strong>, your profile picture has been updated successfully.</p>
    <p>If this wasn't you, please change your password immediately.</p>
    <a href="${process.env.CLIENT_URL}/settings" class="btn">Go to Settings</a>
  `;
  await sendEmail(user.email, 'SoundWave profile picture updated', emailTemplate(content, 'Avatar Changed'));
};

export const sendSongApprovedEmail = async (user, song) => {
  const content = `
    <h1>Your Song is Live! 🎉</h1>
    <p>Great news <strong>${user.displayName || user.username}</strong>! Your song has been approved and is now live on SoundWave.</p>
    <div style="margin:20px 0">
      <div class="info-row"><span class="info-label">Song Title</span><span class="info-value">${song.title}</span></div>
      <div class="info-row"><span class="info-label">Approved At</span><span class="info-value">${new Date().toUTCString()}</span></div>
    </div>
    <a href="${process.env.CLIENT_URL}/song/${song._id}" class="btn">View Song</a>
  `;
  await sendEmail(user.email, `Your song "${song.title}" is now live!`, emailTemplate(content, 'Song Approved'));
};

export const sendSongRejectedEmail = async (user, song, reason) => {
  const content = `
    <h1>Song Review Update</h1>
    <p>Hello <strong>${user.displayName || user.username}</strong>, after review, your song could not be approved at this time.</p>
    <div style="margin:20px 0">
      <div class="info-row"><span class="info-label">Song Title</span><span class="info-value">${song.title}</span></div>
      <div class="info-row"><span class="info-label">Reason</span><span class="info-value">${reason || 'Does not meet community guidelines'}</span></div>
    </div>
    <p>You may edit and resubmit the song after addressing the feedback above.</p>
    <a href="${process.env.CLIENT_URL}/artist/dashboard" class="btn">Go to Dashboard</a>
  `;
  await sendEmail(user.email, `Update on your song "${song.title}"`, emailTemplate(content, 'Song Review'));
};

export const sendPremiumEmail = async (user) => {
  const content = `
    <h1>Welcome to SoundWave Premium! ⭐</h1>
    <p>Hello <strong>${user.displayName || user.username}</strong>, your Premium subscription is now active!</p>
    <p>Enjoy unlimited skips, offline listening, HD audio, and an ad-free experience.</p>
    <div style="margin:20px 0">
      <div class="info-row"><span class="info-label">Plan</span><span class="info-value">Premium</span></div>
      <div class="info-row"><span class="info-label">Started</span><span class="info-value">${new Date().toUTCString()}</span></div>
    </div>
    <a href="${process.env.CLIENT_URL}/home" class="btn">Start Listening</a>
  `;
  await sendEmail(user.email, 'Welcome to SoundWave Premium!', emailTemplate(content, 'Premium Active'));
};

const sendEmail = async (to, subject, html) => {
  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"SoundWave" <noreply@soundwave.com>',
      to,
      subject,
      html
    });
    console.log(`📧 Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Email send error:', error.message);
    // Don't throw — email failure shouldn't break the request
  }
};

export default sendEmail;
