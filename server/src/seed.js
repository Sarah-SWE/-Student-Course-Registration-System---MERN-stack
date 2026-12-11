import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Course from './models/Course.js';

await mongoose.connect(process.env.MONGO_URI);

const email = process.env.ADMIN_EMAIL.toLowerCase();
if (!(await User.findOne({ email }))) {
  await User.create({ email, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10), role: 'admin' });
  console.log(`Admin created: ${email}`);
} else {
  console.log('Admin already exists.');
}

const sample = [
  { code: 'CS201', name: 'Programming II', creditHours: 3, maxSeats: 30 },
  { code: 'CS305', name: 'Software Testing', creditHours: 3, maxSeats: 25 },
  { code: 'MATH201', name: 'Discrete Mathematics', creditHours: 4, maxSeats: 20 },
  { code: 'BUS110', name: 'Introduction to Management', creditHours: 3, maxSeats: 2 },
];
for (const c of sample) await Course.updateOne({ code: c.code }, { $setOnInsert: c }, { upsert: true });
console.log('Sample courses ready.');

await mongoose.disconnect();
