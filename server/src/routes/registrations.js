import { Router } from 'express';
import mongoose from 'mongoose';
import Student from '../models/Student.js';
import Course from '../models/Course.js';
import Registration from '../models/Registration.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, HttpError } from '../middleware/errors.js';

const router = Router();
router.use(requireAuth);

const MAX_CREDIT_HOURS = 18;

router.post('/', asyncHandler(async (req, res) => {
  const studentNumber =
    req.user.role === 'student' ? req.user.studentNumber : String(req.body.studentNumber ?? '').trim();
  const { courseId } = req.body;

  if (!studentNumber) throw new HttpError(400, 'Choose a student.');
  if (!courseId) throw new HttpError(400, 'Choose a course.');

  const student = await Student.findOne({ studentNumber });
  if (!student) throw new HttpError(404, 'Student not found.');
  const course = mongoose.isValidObjectId(courseId) ? await Course.findById(courseId) : null;
  if (!course) throw new HttpError(404, 'Course not found.');

  if (await Registration.findOne({ student: student._id, course: course._id })) {
    throw new HttpError(409, `${student.fullName} is already registered in ${course.code}.`);
  }

  const existingRegs = await Registration.find({ student: student._id }).populate('course', 'creditHours');
  const currentHours = existingRegs.reduce((sum, r) => sum + (r.course?.creditHours ?? 0), 0);

  if (currentHours + course.creditHours > MAX_CREDIT_HOURS) {
    throw new HttpError(
      400,
      `Cannot register in ${course.code} (${course.creditHours} hrs). Current load is ${currentHours}/${MAX_CREDIT_HOURS} credit hours.`
    );
  }

  const updated = await Course.findOneAndUpdate(
    { _id: course._id, $expr: { $lt: ['$seatsTaken', '$maxSeats'] } },
    { $inc: { seatsTaken: 1 } },
    { new: true }
  );
  if (!updated) throw new HttpError(409, `${course.code} is full. There are no seats left.`);

  try {
    await Registration.create({ student: student._id, course: course._id });
  } catch (err) {
    await Course.updateOne({ _id: course._id }, { $inc: { seatsTaken: -1 } });
    if (err.code === 11000) throw new HttpError(409, `${student.fullName} is already registered in ${course.code}.`);
    throw err;
  }

  res.status(201).json({
    message: `${student.fullName} is now registered in ${course.code}.`,
    seatsLeft: updated.maxSeats - updated.seatsTaken,
  });
}));

router.delete('/:registrationId', asyncHandler(async (req, res) => {
  const { registrationId } = req.params;
  if (!mongoose.isValidObjectId(registrationId)) {
    throw new HttpError(400, 'Invalid registration ID.');
  }

  const registration = await Registration.findById(registrationId);
  if (!registration) {
    throw new HttpError(404, 'Registration not found.');
  }

  if (req.user.role === 'student') {
    const student = await Student.findOne({ studentNumber: req.user.studentNumber });
    if (!student || String(registration.student) !== String(student._id)) {
      throw new HttpError(403, 'You can only drop your own courses.');
    }
  }

  await Registration.deleteOne({ _id: registration._id });

  const course = await Course.findOneAndUpdate(
    { _id: registration.course, seatsTaken: { $gt: 0 } },
    { $inc: { seatsTaken: -1 } },
    { new: true }
  );

  res.json({
    message: 'Course dropped successfully.',
    seatsLeft: course ? course.maxSeats - course.seatsTaken : null,
  });
}));

router.get('/student/:studentNumber', asyncHandler(async (req, res) => {
  const { studentNumber } = req.params;
  if (req.user.role === 'student' && req.user.studentNumber !== studentNumber) {
    throw new HttpError(403, 'You can only view your own registered courses.');
  }
  const student = await Student.findOne({ studentNumber });
  if (!student) throw new HttpError(404, 'Student not found.');

  const records = await Registration.find({ student: student._id }).populate('course').sort('registeredAt');
  res.json({
    student: { studentNumber: student.studentNumber, fullName: student.fullName },
    registrations: records.map((r) => ({
      id: r._id,
      registeredAt: r.registeredAt,
      course: { id: r.course._id, code: r.course.code, name: r.course.name, creditHours: r.course.creditHours },
    })),
  });
}));

export default router;
