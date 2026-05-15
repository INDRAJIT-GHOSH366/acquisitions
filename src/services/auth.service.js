import logger from '#config/logger.js';
import bcrypt from 'bcrypt';
import { db } from '#config/database.js';
import { users } from '#models/user.model.js';
import { eq } from 'drizzle-orm';

const DEFAULT_SALT_ROUNDS = 10;
const parsedSaltRounds = Number.parseInt(
  process.env.BCRYPT_SALT_ROUNDS ?? `${DEFAULT_SALT_ROUNDS}`,
  10
);
const saltRounds = Number.isNaN(parsedSaltRounds)
  ? DEFAULT_SALT_ROUNDS
  : parsedSaltRounds;
const INVALID_CREDENTIALS_ERROR = 'invalid email or password';

export const hashPassword = async password => {
  try {
    return await bcrypt.hash(password, saltRounds);
  } catch (error) {
    logger.error('Error hashing password', { error });
    throw new Error('Error hashing password', { cause: error });
  }
};

export const loginUser = async ({ email, password }) => {
  try {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        password: users.password,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      throw new Error(INVALID_CREDENTIALS_ERROR);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error(INVALID_CREDENTIALS_ERROR);
    }

    logger.info(`User ${user.email} logged in successfully`);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch (error) {
    logger.error('Error logging in user', { error });
    throw error;
  }
};

export const logoutUser = async ({ hasSessionToken }) => {
  logger.info('User logout requested', { hasSessionToken });
  return { success: true };
};

export const createUser = async ({ name, email, password, role = 'user' }) => {
  try {
    const passwordHash = await hashPassword(password);

    const [newUser] = await db
      .insert(users)
      .values({ name, email, password: passwordHash, role })
      .onConflictDoNothing({ target: users.email })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      });
    if (!newUser) {
      throw new Error('user with this email already exists');
    }

    logger.info(`User ${newUser.email} created successfully with id ${newUser.id}`);
    return newUser;
  } catch (error) {
    logger.error('Error creating user', { error });
    throw error;
  }
};
