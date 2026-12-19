import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Generates a signed JWT valid for 7 days.
 * @param {string} userId
 * @returns {string}
 */
const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

/**
 * Strips sensitive fields from a user document.
 */
const sanitizeUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  createdAt: user.createdAt,
});

/**
 * POST /api/auth/signup
 * Registers a new user and returns a JWT + user profile.
 */
export const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();
    const trimmedUsername = username.trim();

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: trimmedUsername }],
    })
      .select('_id email username')
      .lean();

    if (existingUser) {
      const conflictField =
        existingUser.email === normalizedEmail ? 'email' : 'username';
      return res.status(409).json({
        success: false,
        data: null,
        message: `An account with that ${conflictField} already exists.`,
      });
    }

    const user = await User.create({
      username: trimmedUsername,
      email: normalizedEmail,
      password,
    });

    const token = signToken(user._id);

    return res.status(201).json({
      success: true,
      data: {
        token,
        user: sanitizeUser(user),
      },
      message: 'Account created successfully.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 * Authenticates an existing user by email and password.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(user._id);

    return res.status(200).json({
      success: true,
      data: {
        token,
        user: sanitizeUser(user),
      },
      message: 'Logged in successfully.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user.
 */
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: { user: req.user },
    message: 'Current user fetched successfully.',
  });
};

