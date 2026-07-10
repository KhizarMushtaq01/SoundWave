import mongoose from 'mongoose';

const playlistSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ownerName: String,
  coverImage: { type: String, default: '' },
  songs: [{
    song: { type: mongoose.Schema.Types.ObjectId, ref: 'Song' },
    addedAt: { type: Date, default: Date.now },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  isPublic: { type: Boolean, default: true },
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  followerCount: { type: Number, default: 0 },
  tags: [String],
  totalDuration: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  genre: String
}, { timestamps: true });

playlistSchema.index({ name: 'text', description: 'text' });

export default mongoose.model('Playlist', playlistSchema);
