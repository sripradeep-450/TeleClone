import { NextFunction, Response } from 'express';
import { Notification } from '../models/Notification';
import { AuthenticatedRequest } from '../types';
import { ApiError } from '../utils/ApiError';

export async function getNotifications(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const notifications = await Notification.find({ userId: req.user!.userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('senderId', 'fullName username profilePicture')
      .populate('conversationId', 'type groupName groupImage');

    const unreadCount = await Notification.countDocuments({
      userId: req.user!.userId,
      isRead: false,
    });

    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    next(error);
  }
}

export async function markNotificationRead(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.userId },
      { $set: { isRead: true } },
      { new: true }
    );
    if (!notif) {
      throw new ApiError(404, 'Notification not found.');
    }
    res.json({ success: true, notification: notif });
  } catch (error) {
    next(error);
  }
}

export async function markAllNotificationsRead(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await Notification.updateMany(
      { userId: req.user!.userId, isRead: false },
      { $set: { isRead: true } }
    );
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
}

export async function deleteNotification(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user!.userId,
    });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
