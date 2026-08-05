import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

export const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(new AppError('Authentication required.', 401));
  try {
    const { id } = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user) return next(new AppError('This account no longer exists.', 401));
    req.user = user;
    next();
  } catch {
    next(new AppError('Your session is invalid or has expired.', 401));
  }
};

