import { NextFunction, Response } from 'express';
import { User } from '../models/User';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { AuthenticatedRequest } from '../types';

export async function globalSearch(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const query = String(req.query.q || '').trim();

    if (!query) {
      res.json({
        success: true,
        users: [],
        conversations: [],
        messages: [],
      });
      return;
    }

    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');

    const [users, userConversations] = await Promise.all([
      User.find({
        _id: { $ne: userId },
        $or: [{ fullName: regex }, { username: regex }, { email: regex }],
      })
        .select('fullName username profilePicture bio isOnline lastSeen')
        .limit(20),
      Conversation.find({
        participants: userId,
        deletedBy: { $ne: userId },
      })
        .populate('participants', 'fullName username profilePicture isOnline lastSeen')
        .populate('lastMessage'),
    ]);

    const matchingConversations = userConversations.filter((conv) => {
      if (conv.type === 'group') {
        return (
          regex.test(conv.groupName || '') ||
          regex.test(conv.groupDescription || '')
        );
      }
      const other = (conv.participants as unknown as Array<{
        _id: { toString(): string };
        fullName: string;
        username: string;
      }>).find((p) => p._id.toString() !== userId);
      return other ? regex.test(other.fullName) || regex.test(other.username) : false;
    });

    const convIds = userConversations.map((c) => c._id);
    const messages = await Message.find({
      conversationId: { $in: convIds },
      deletedFor: { $ne: userId },
      isDeletedForEveryone: false,
      content: regex,
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .populate('senderId', 'fullName username profilePicture')
      .populate('conversationId', 'type groupName groupImage participants');

    res.json({
      success: true,
      users,
      conversations: matchingConversations.map((c) => c.toJSON()),
      messages,
    });
  } catch (error) {
    next(error);
  }
}
