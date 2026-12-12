import { Request } from 'express';
import { Types } from 'mongoose';

export interface AuthUserPayload {
  userId: string;
  username: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
}

export type MessageType =
  | 'text'
  | 'image'
  | 'video'
  | 'document'
  | 'audio'
  | 'voice'
  | 'gif';

export type MessageStatus = 'sent' | 'delivered' | 'read';

export type ConversationType = 'private' | 'group';

export type StorageProviderType = 'local' | 'cloudinary' | 's3';

export interface AttachmentMetadata {
  url: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  duration?: number;
  storageProvider: StorageProviderType;
}

export interface PopulatedUserSummary {
  _id: Types.ObjectId | string;
  fullName: string;
  username: string;
  profilePicture?: string;
  bio?: string;
  isOnline: boolean;
  lastSeen: Date;
}
