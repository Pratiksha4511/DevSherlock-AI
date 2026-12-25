import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
    match: /^[a-z0-9._-]+$/
  },
  passwordHash: {
    type: String,
    required: true,
    select: false
  },
  tokenVersion: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

export default mongoose.model('User', UserSchema);
