import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Student from "../models/Student.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler, HttpError } from "../middleware/errors.js";

const router = Router();

async function publicUser(user) {
  let fullName = "Registrar";
  if (user.role === "student") {
    const student = await Student.findOne({
      studentNumber: user.studentNumber,
    });
    fullName = student?.fullName ?? user.email;
  }
  return {
    email: user.email,
    role: user.role,
    studentNumber: user.studentNumber ?? null,
    fullName,
  };
}

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email?.trim() || !password)
      throw new HttpError(400, "Enter your email and password.");

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    const valid = user && (await bcrypt.compare(password, user.passwordHash));
    if (!valid) throw new HttpError(401, "Incorrect email or password.");

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        studentNumber: user.studentNumber ?? null,
      },
      process.env.JWT_SECRET,
    );
    res.json({ token, user: await publicUser(user) });
  }),
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    if (!user) throw new HttpError(401, "Your account no longer exists.");
    res.json(await publicUser(user));
  }),
);

export default router;
