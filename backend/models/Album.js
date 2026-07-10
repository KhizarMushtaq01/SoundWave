import mongoose from 'mongoose';

const albumSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  artist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  artistName: String,
  coverImage: { type: String, default: '' },
  songs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }],
  genre: [String],
  releaseDate: { type: Date, default: Date.now },
  description: String,
  isPublic: { type: Boolean, default: true },
  totalPlays: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  type: { type: String, enum: ['album', 'ep', 'single'], default: 'album' },
  isApproved: { type: Boolean, default: false },
  label: String,
  copyright: String
}, { timestamps: true });

albumSchema.index({ title: 'text', artistName: 'text' });

export default mongoose.model('Album', albumSchema);
