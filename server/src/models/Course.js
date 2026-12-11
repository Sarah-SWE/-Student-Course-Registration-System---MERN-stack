import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  creditHours: { type: Number, required: true, min: 1 },
  maxSeats: { type: Number, required: true, min: 1 },
  seatsTaken: { type: Number, default: 0, min: 0 },
});

export default mongoose.model('Course', courseSchema);
