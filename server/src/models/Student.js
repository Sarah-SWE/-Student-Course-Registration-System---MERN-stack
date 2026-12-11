import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  studentNumber: { type: String, required: true, unique: true, trim: true },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
});

export default mongoose.model('Student', studentSchema);
