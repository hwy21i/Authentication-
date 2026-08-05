import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { createJWT, createVerificationToken } from '../utils/token.js';
import { sendVerificationEmail } from '../utils/sendEmail.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validCredentials = ({ email, password }) => emailPattern.test(email || '') && typeof password === 'string' && password.length >= 8;
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, isVerified: user.isVerified, createdAt: user.createdAt });

const sendVerification = async (user) => {
  const { token, hashedToken } = createVerificationToken();
  user.verificationToken = hashedToken;
  user.verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save({ validateBeforeSave: false });
  return sendVerificationEmail({ email: user.email, name: user.name, token });
};

export const signup = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || name.trim().length < 2 || !validCredentials({ email, password })) throw new AppError('Enter a name, valid email, and password of at least 8 characters.', 400);
  if (await User.exists({ email: email.toLowerCase() })) throw new AppError('An account with this email already exists.', 409);
  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({ name: name.trim(), email, password: hashedPassword });
  try {
    const delivery = await sendVerification(user);
    const localVerification = delivery?.verificationUrl;
    res.status(201).json({
      message: localVerification ? 'Account created. Opening the local verification link.' : 'Account created. Check your inbox to verify your email.',
      user: publicUser(user),
      verificationUrl: localVerification
    });
  } catch (error) {
    console.error('Verification email failed:', error.message);
    res.status(201).json({
      message: 'Account created, but no verification email could be delivered. Configure SMTP, then request a new verification email.',
      user: publicUser(user),
      emailDeliveryAvailable: false
    });
  }
};

export const signin = async (req, res) => {
  const { email, password } = req.body;
  if (!validCredentials({ email, password })) throw new AppError('Enter a valid email and password.', 400);
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) throw new AppError('Invalid email or password.', 401);
  if (!user.isVerified) throw new AppError('Please verify your email before signing in.', 403);
  res.json({ message: 'Welcome back!', token: createJWT(user._id), user: publicUser(user) });
};

export const verifyEmail = async (req, res) => {
  if (!req.body.token) throw new AppError('Verification token is required.', 400);
  const hashed = crypto.createHash('sha256').update(req.body.token).digest('hex');
  const user = await User.findOne({ verificationToken: hashed, verificationTokenExpires: { $gt: new Date() } }).select('+verificationToken +verificationTokenExpires');
  if (!user) throw new AppError('This verification link is invalid or has expired.', 400);
  user.isVerified = true; user.verificationToken = undefined; user.verificationTokenExpires = undefined;
  await user.save();
  res.json({ message: 'Email verified. You can now sign in.' });
};

export const resendVerification = async (req, res) => {
  const { email } = req.body;
  if (!emailPattern.test(email || '')) throw new AppError('Enter a valid email address.', 400);
  const user = await User.findOne({ email: email.toLowerCase() }).select('+verificationToken +verificationTokenExpires');
  if (!user || user.isVerified) return res.json({ message: 'If an unverified account exists, a verification email has been sent.' });
  const delivery = await sendVerification(user);
  res.json({
    message: delivery?.verificationUrl ? 'Opening the local verification link.' : 'A fresh verification link has been sent.',
    verificationUrl: delivery?.verificationUrl
  });
};

export const me = async (req, res) => res.json({ user: publicUser(req.user) });

// JWTs are stateless in this starter. Signing out is completed client-side by
// discarding the token; this endpoint makes the action explicit for API clients.
export const signout = async (req, res) => res.json({ message: 'Signed out successfully.' });
