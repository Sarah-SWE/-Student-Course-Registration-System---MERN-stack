import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  registeredAt: { type: Date, default: Date.now },
});

// Business rule 3: a student cannot register twice in the same course.
registrationSchema.index({ student: 1, course: 1 }, { unique: true });

export default mongoose.model('Registration', registrationSchema);
