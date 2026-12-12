import { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { User } from '../models/User';
import { AuthenticatedRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { signToken } from '../utils/jwt';
import { storageService } from '../services/storage.service';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { fullName, username, email, phoneNumber, password } = req.body as {
      fullName: string;
      username: string;
      email: string;
      phoneNumber: string;
      password: string;
    };

    const existing = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }],
    });

    if (existing) {
      const conflict = existing.email === email.toLowerCase() ? 'email' : 'username';
      throw new ApiError(409, `An account with this ${conflict} already exists.`);
    }

    let profilePicture = '';
    if (req.file) {
      const saved = await storageService.saveFile({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        folder: 'avatars',
      });
      profilePicture = saved.url;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName,
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      phoneNumber,
      passwordHash,
      profilePicture,
      isOnline: true,
      lastSeen: new Date(),
    });

    const token = signToken({
      userId: user._id.toString(),
      username: user.username,
      email: user.email,
    });

    res.status(201).json({
      success: true,
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { identifier, password } = req.body as {
      identifier: string;
      password: string;
    };

    const normalized = identifier.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: normalized }, { username: normalized }],
    }).select('+passwordHash');

    if (!user) {
      throw new ApiError(401, 'Invalid email/username or password.');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new ApiError(401, 'Invalid email/username or password.');
    }

    user.isOnline = true;
    user.lastSeen = new Date();
    await user.save();

    const token = signToken({
      userId: user._id.toString(),
      username: user.username,
      email: user.email,
    });

    res.json({
      success: true,
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (req.user?.userId) {
      await User.findByIdAndUpdate(req.user.userId, {
        isOnline: false,
        lastSeen: new Date(),
      });
    }
    res.json({ success: true, message: 'Logged out successfully.' });
  } catch (error) {
    next(error);
  }
}

export async function getMe(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await User.findById(req.user?.userId);
    if (!user) {
      throw new ApiError(404, 'User not found.');
    }
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email } = req.body as { email: string };
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Do not reveal user existence
      res.json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been generated.',
      });
      return;
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    console.info(`[Password Reset] User ${user.email} reset token: ${rawToken}`);

    res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been generated.',
      ...(process.env.NODE_ENV !== 'production' ? { devResetToken: rawToken } : {}),
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { token, newPassword } = req.body as { token: string; newPassword: string };
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    }).select('+passwordHash +resetPasswordTokenHash +resetPasswordExpiresAt');

    if (!user) {
      throw new ApiError(400, 'Reset token is invalid or has expired.');
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();

    res.json({ success: true, message: 'Password has been reset successfully. You can now log in.' });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { currentPassword, newPassword } = req.body as {
      currentPassword: string;
      newPassword: string;
    };

    const user = await User.findById(req.user?.userId).select('+passwordHash');
    if (!user) {
      throw new ApiError(404, 'User not found.');
    }

    const matches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!matches) {
      throw new ApiError(400, 'Current password is incorrect.');
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    next(error);
  }
}
