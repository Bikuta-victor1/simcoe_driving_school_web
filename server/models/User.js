// A simple User model with unique email + hashed password.

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'admin' }, // optional: roles for future RBAC
}, { timestamps: true });

export default mongoose.model('User', userSchema);
