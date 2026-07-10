import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: [
      'song_upload', 'song_play', 'song_like', 'song_unlike',
      'playlist_create', 'playlist_follow', 'playlist_unfollow',
      'album_create', 'album_like',
      'user_follow', 'user_unfollow',
      'profile_update', 'password_change', 'avatar_change', 'email_change',
      'login', 'register', 'premium_subscribe', 'song_approve', 'song_reject'
    ],
    required: true
  },
  targetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  targetSong: { type: mongoose.Schema.Types.ObjectId, ref: 'Song' },
  targetPlaylist: { type: mongoose.Schema.Types.ObjectId, ref: 'Playlist' },
  targetAlbum: { type: mongoose.Schema.Types.ObjectId, ref: 'Album' },
  metadata: mongoose.Schema.Types.Mixed,
  ip: String,
  userAgent: String
}, { timestamps: true });

activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ type: 1, createdAt: -1 });

export default mongoose.model('Activity', activitySchema);
