# TeleClone — Full-Stack Telegram-Inspired Messaging App

A production-quality, full-stack real-time messaging application inspired by **Telegram Web**, built with **TypeScript**, **React**, **Node.js**, **Express**, **Socket.IO**, and **MongoDB**.

## Features

- **Authentication**: Registration (with optional profile photo), login via email or username, bcrypt password hashing, JWT auth, persistent sessions, protected routes, forgot/reset password flow.
- **Real-Time Messaging**: Instant delivery via Socket.IO with auto-reconnect, Sent/Delivered/Read receipts (`✓`, `✓✓`, blue `✓✓`), live typing indicators, and dynamic online/last-seen presence.
- **Rich Message Types & Actions**: Text, images, videos, documents, audio files, voice messages (in-browser `MediaRecorder`), emojis & GIFs, reply, forward, edit, delete (for me / everyone), copy text, emoji reactions, date separators, image lightbox preview, attachment downloads, and in-chat message search.
- **Chat Management**: Pin, archive, mute, delete conversations, unread count badges, and last-message previews.
- **Group Chats**: Create groups with avatar & description, add/remove members, promote/demote admins, leave or delete groups.
- **Global Search, Contacts, Notifications & Settings**: MongoDB-indexed global search across users, chats, and messages; contacts manager; real-time notification center; light/dark/system themes; privacy & notification settings.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Shadcn/Radix UI, Lucide Icons, React Router DOM, TanStack Query, React Hook Form, Zod, Socket.IO Client.
- **Backend**: Node.js, Express, TypeScript, Socket.IO, JWT, bcryptjs, Multer, Zod, Helmet, CORS, express-rate-limit.
- **Database**: MongoDB with Mongoose ODM.
- **Storage**: Pluggable `IStorageProvider` (`local` disk storage by default, extensible to Cloudinary or AWS S3).

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment**:
   - Copy `.env.example` to `server/.env` and `client/.env` (pre-configured defaults are included for local development).
   - Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/telegram_clone`) or set `MONGO_URI` to your MongoDB Atlas connection string.
3. **Seed sample data**:
   ```bash
   npm run seed
   ```
   Sample accounts (password: `Password123!`): `alice@example.com`, `bob@example.com`, `clara@example.com`.
4. **Run development servers**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`
5. **Run verification tests**:
   ```bash
   npm test --workspace=server
   ```
