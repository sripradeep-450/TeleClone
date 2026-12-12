export interface PrivacySettings {
  showLastSeen: 'everyone' | 'contacts' | 'nobody';
  showProfilePhoto: 'everyone' | 'contacts' | 'nobody';
  showPhoneNumber: 'everyone' | 'contacts' | 'nobody';
}

export interface NotificationSettings {
  sound: boolean;
  desktop: boolean;
  preview: boolean;
}

export interface User {
  _id: string;
  fullName: string;
  username: string;
  email?: string;
  phoneNumber?: string;
  profilePicture?: string;
  bio?: string;
  isOnline: boolean;
  lastSeen: string | null;
  privacySettings?: PrivacySettings;
  notificationSettings?: NotificationSettings;
  themePreference?: 'light' | 'dark' | 'system';
  createdAt?: string;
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

export interface Attachment {
  url: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  duration?: number;
  storageProvider?: 'local' | 'cloudinary' | 's3';
}

export interface Reaction {
  emoji: string;
  userIds: string[];
}

export interface Message {
  _id: string;
  conversationId: string;
  senderId: User;
  messageType: MessageType;
  content: string;
  attachments: Attachment[];
  replyTo?: {
    _id: string;
    content: string;
    messageType: MessageType;
    senderId: { _id: string; fullName: string; username: string };
    attachments?: Attachment[];
    isDeletedForEveryone?: boolean;
  } | null;
  forwardedFrom?: {
    messageId?: string;
    senderId?: string;
    senderName: string;
  };
  reactions: Reaction[];
  status: MessageStatus;
  deliveredTo: string[];
  readBy: string[];
  isDeletedForEveryone?: boolean;
  editedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Conversation {
  _id: string;
  type: 'private' | 'group';
  participants: User[];
  groupName?: string;
  groupDescription?: string;
  groupImage?: string;
  admins: Array<User | string>;
  createdBy: string;
  lastMessage?: Message | null;
  lastMessageAt: string;
  pinnedBy: string[];
  archivedBy: string[];
  mutedBy: string[];
  unreadCounts: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  _id: string;
  userId: string;
  type: 'message' | 'mention' | 'group_add' | 'group_admin' | 'reaction' | 'system';
  conversationId?: {
    _id: string;
    type: 'private' | 'group';
    groupName?: string;
    groupImage?: string;
  };
  senderId?: User;
  message: string;
  isRead: boolean;
  createdAt: string;
}
