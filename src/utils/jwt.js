import jwt from 'jsonwebtoken';
import logger from '#config/logger.js';
const JWT_SECRET =
  process.env.JWT_SECRET ||
  'development-only-secret-change-this-before-production';
const JWT_EXPIRY_IN = process.env.JWT_EXPIRY_IN || '1d';

if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET must be set in production.');
}

export const jwtToken = {
  sign: payload => {
    try {
      return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY_IN });
    } catch (error) {
      logger.error('Failed to sign token', { error });
      throw new Error('Failed to sign token', { cause: error });
    }
  },
  verify: token => {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      logger.error('Failed to verify token', { error });
      throw new Error('Failed to verify token', { cause: error });
    }
  },
};
