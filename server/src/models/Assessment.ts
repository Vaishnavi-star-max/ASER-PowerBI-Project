import mongoose, { type InferSchemaType } from 'mongoose';

export type ReadingLevel = 'Below' | 'At' | 'Above';
export type ArithmeticLevel = 'Cannot' | 'Basic' | 'Good';
export type StudentCategory = 'Weak' | 'Average' | 'Strong';

const assessmentSchema = new mongoose.Schema(
  {
    offlineId: { type: String, required: false, index: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    className: { type: String, required: true, index: true },
    readingLevel: { type: String, required: true, enum: ['Below', 'At', 'Above'] },
    arithmeticLevel: { type: String, required: true, enum: ['Cannot', 'Basic', 'Good'] },
    category: { type: String, required: true, enum: ['Weak', 'Average', 'Strong'], index: true },
    assessedAt: { type: Date, required: true },
  },
  { timestamps: true }
);

assessmentSchema.index(
  { teacherId: 1, offlineId: 1 },
  { unique: true, sparse: true }
);

export type AssessmentDoc = InferSchemaType<typeof assessmentSchema>;

export const Assessment = mongoose.model('Assessment', assessmentSchema);
