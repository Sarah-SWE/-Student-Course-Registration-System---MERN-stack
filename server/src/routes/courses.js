import { Router } from 'express';
import Course from '../models/Course.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler, HttpError } from '../middleware/errors.js';

const router = Router();
router.use(requireAuth);

const withSeatsLeft = (c) => ({ ...c.toObject(), seatsLeft: c.maxSeats - c.seatsTaken });

// Requirement 5: only courses that still have a free seat.
router.get('/available', asyncHandler(async (req, res) => {
  const courses = await Course.find({ $expr: { $lt: ['$seatsTaken', '$maxSeats'] } }).sort('code');
  res.json(courses.map(withSeatsLeft));
}));

router.get('/', requireRole('admin'), asyncHandler(async (req, res) => {
  const courses = await Course.find().sort('code');
  res.json(courses.map(withSeatsLeft));
}));

// Requirements 3 and 4: add a course, refusing duplicates and non-positive numbers.
router.post('/', requireRole('admin'), asyncHandler(async (req, res) => {
  const code = String(req.body.code ?? '').trim().toUpperCase();
  const name = String(req.body.name ?? '').trim();
  const creditHours = Number(req.body.creditHours);
  const maxSeats = Number(req.body.maxSeats);

  if (!code || !name) throw new HttpError(400, 'Course code and course name are required.');
  if (!Number.isInteger(creditHours) || creditHours <= 0) {
    throw new HttpError(400, 'Credit hours must be a positive whole number.');
  }
  if (!Number.isInteger(maxSeats) || maxSeats <= 0) {
    throw new HttpError(400, 'Maximum seats must be a positive whole number.');
  }
  if (await Course.findOne({ code })) throw new HttpError(409, `Course code ${code} already exists.`);

  const course = await Course.create({ code, name, creditHours, maxSeats });
  res.status(201).json({ message: `${code} was added with ${maxSeats} seats.`, course: withSeatsLeft(course) });
}));

export default router;
