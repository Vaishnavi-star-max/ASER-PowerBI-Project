import mongoose, { type InferSchemaType } from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    className: { type: String, required: true, index: true },
    rollNo: { type: Number, required: false },
  },
  { timestamps: true }
);

export type StudentDoc = InferSchemaType<typeof studentSchema>;

export const Student = mongoose.model('Student', studentSchema);
