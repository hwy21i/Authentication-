import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export const createJWT = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

export const createVerificationToken = () => {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hashedToken: crypto.createHash('sha256').update(token).digest('hex') };
};

