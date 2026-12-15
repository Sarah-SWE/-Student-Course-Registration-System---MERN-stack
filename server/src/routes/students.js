import { Router } from 'express';
import bcrypt from 'bcryptjs';
import Student from '../models/Student.js';
import User from '../models/User.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler, HttpError } from '../middleware/errors.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

router.get('/', asyncHandler(async (req, res) => {
  res.json(await Student.find().sort('studentNumber'));
}));

// Requirements 1 and 2: add a student, refusing duplicates and empty fields.
router.post('/', asyncHandler(async (req, res) => {
  const studentNumber = String(req.body.studentNumber ?? '').trim();
  const fullName = String(req.body.fullName ?? '').trim();
  const email = String(req.body.email ?? '').trim().toLowerCase();
  const password = String(req.body.password ?? '');

  if (!studentNumber || !fullName || !email || !password) {
    throw new HttpError(400, 'Student number, full name, email and password are all required.');
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  if (password.length < 6) throw new HttpError(400, 'The password must be at least 6 characters.');

  if (await Student.findOne({ studentNumber })) {
    throw new HttpError(409, `Student number ${studentNumber} already exists.`);
  }
  if ((await Student.findOne({ email })) || (await User.findOne({ email }))) {
    throw new HttpError(409, 'This email address is already in use.');
  }

  const student = await Student.create({ studentNumber, fullName, email });
  await User.create({
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: 'student',
    studentNumber,
  });
  res.status(201).json({ message: `${fullName} was added as a student.`, student });
}));

export default router;
