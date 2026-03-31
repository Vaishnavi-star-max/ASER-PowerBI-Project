import mongoose, { type InferSchemaType } from 'mongoose';

export type UserRole = 'teacher' | 'admin';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    role: { type: String, required: true, enum: ['teacher', 'admin'] },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema>;

export const User = mongoose.model('User', userSchema);
