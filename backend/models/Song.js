import mongoose from 'mongoose';

const songSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  artist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  artistName: String, // denormalized for fast queries
  album: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Album'
  },
  albumName: String,
  coverImage: {
    type: String,
    default: ''
  },
  audioFile: {
    type: String,
    required: true
  },
  duration: {
    type: Number,
    default: 0
  },
  genre: [{
    type: String,
    enum: ['pop','rock','hip-hop','r&b','electronic','jazz','classical','country','latin','indie','metal','folk','blues','reggae','soul','dance','alternative','other']
  }],
  tags: [String],
  lyrics: String,
  plays: {
    type: Number,
    default: 0
  },
  likes: {
    type: Number,
    default: 0
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  isExplicit: {
    type: Boolean,
    default: false
  },
  releaseDate: {
    type: Date,
    default: Date.now
  },
  language: {
    type: String,
    default: 'English'
  },
  waveformData: [Number], // for waveform visualization
  bpm: Number,
  key: String,
  mood: String,
  isApproved: {
    type: Boolean,
    default: false
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: Date,
  featuredArtists: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  fileSize: Number,
  format: String
}, { timestamps: true });

songSchema.index({ title: 'text', artistName: 'text', tags: 'text' });
songSchema.index({ genre: 1, plays: -1 });
songSchema.index({ artist: 1, createdAt: -1 });

export default mongoose.model('Song', songSchema);
