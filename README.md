# 🎵 SoundWave — Full-Stack Music Platform

A premium Spotify-inspired music streaming platform built with React, Express, MongoDB, and Nodemailer. Features a full music player, artist uploads, admin dashboard, and email notifications.

---

## 🚀 Tech Stack

| Layer | Tech |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS v4, Zustand, React Router v6, Framer Motion |
| **Backend** | Node.js, Express.js (ESM), MongoDB + Mongoose |
| **Auth** | JWT (jsonwebtoken), bcryptjs |
| **Email** | Nodemailer (Gmail SMTP) |
| **File Uploads** | Multer (local disk storage) |

---

## 📁 Project Structure

```
soundwave/
├── backend/
│   ├── controllers/     # Business logic
│   ├── middleware/       # Auth, file upload
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── utils/           # Email utility
│   ├── uploads/         # Song/cover/avatar files
│   └── server.js        # Entry point
└── frontend/
    └── src/
        ├── components/
        │   ├── layout/  # Sidebar, TopBar, Layouts
        │   ├── player/  # Music player
        │   └── ui/      # Reusable components
        ├── pages/
        │   ├── auth/    # Login, Register, Reset
        │   ├── user/    # Profile, Settings, Liked
        │   ├── artist/  # Dashboard, Upload, MyMusic
        │   └── admin/   # Dashboard, Users, Songs, Activity
        ├── store/       # Zustand stores (auth, player, theme)
        └── utils/       # Axios instance
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- Gmail account with App Password enabled

### 1. Backend Setup

```bash
cd soundwave/backend
npm install
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/soundwave
JWT_SECRET=your_random_secret_key_here
JWT_EXPIRES_IN=7d

# Gmail: enable 2FA, then create App Password at myaccount.google.com/apppasswords
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=your_16_char_app_password
EMAIL_FROM=SoundWave <youremail@gmail.com>

CLIENT_URL=http://localhost:5173
UPLOAD_DIR=uploads
```

Start the backend:
```bash
npm run dev   # uses node --watch (Node 18+)
# OR
npm start     # production
```

### 2. Frontend Setup

```bash
cd soundwave/frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

---

## 🌐 All Pages & Routes

| Route | Page | Auth Required |
|---|---|---|
| `/home` | Home — trending, new releases, featured playlists | No |
| `/discover` | Discover — browse all songs, filter by genre | No |
| `/search` | Search — songs, artists, playlists | No |
| `/library` | Your library — playlists | Yes |
| `/liked` | Liked songs | Yes |
| `/recent` | Recently played | Yes |
| `/song/:id` | Song detail + lyrics | No |
| `/playlist/:id` | Playlist page | No (public) |
| `/album/:id` | Album page | No |
| `/artist/:id` | Artist profile | No |
| `/profile/:username` | User profile | No |
| `/settings` | Profile & security settings | Yes |
| `/premium` | Premium upgrade page | No |
| `/login` | Login | Guest only |
| `/register` | Register | Guest only |
| `/forgot-password` | Password reset request | Guest only |
| `/reset-password/:token` | Password reset form | Guest only |
| `/artist-dashboard` | Artist stats & overview | Artist+ |
| `/upload` | Upload a song | Artist+ |
| `/my-music` | Manage uploaded songs | Artist+ |
| `/admin` | Admin dashboard | Admin only |
| `/admin/users` | User management | Admin only |
| `/admin/songs` | Song moderation | Admin only |
| `/admin/activity` | Activity log | Admin only |

---

## 📧 Email Notifications

Emails are sent automatically for:

| Event | Trigger |
|---|---|
| Welcome email | On registration |
| Login alert | On every sign-in (with IP + device) |
| Password reset | Forgot password request |
| Password changed | After successful password change |
| Profile updated | After profile save |
| Avatar changed | After avatar upload |
| Song approved | When admin approves a song |
| Song rejected | When admin rejects a song (with reason) |
| Premium activated | After subscribing to premium |

---

## 👤 User Roles

| Role | Capabilities |
|---|---|
| `user` | Listen, like, create playlists, follow |
| `artist` | All user capabilities + upload songs, view stats |
| `admin` | All capabilities + moderate songs, manage users, view activity |

### Creating Your First Admin

After registering, update a user's role in MongoDB:
```js
// In MongoDB shell or Compass
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
```

---

## 🎵 Music Player Features

- Play/Pause, Next/Previous track
- Shuffle & Repeat (none/all/one)
- Volume control + mute
- Progress bar with seek
- Equalizer animation while playing
- Auto-advance to next song in queue
- Play count tracking
- Recently played history

---

## 🔐 API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (protected)
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password/:token`
- `POST /api/auth/change-password` (protected)

### Songs
- `GET /api/songs` — All approved public songs
- `GET /api/songs/trending`
- `GET /api/songs/new-releases`
- `GET /api/songs/:id`
- `POST /api/songs` — Upload (artist+, multipart)
- `POST /api/songs/:id/play`
- `POST /api/songs/:id/like` (protected)
- `DELETE /api/songs/:id` (owner)

### Playlists
- `GET /api/playlists`
- `GET /api/playlists/featured`
- `GET /api/playlists/mine` (protected)
- `POST /api/playlists` (protected)
- `POST /api/playlists/:id/songs` — Add song
- `POST /api/playlists/:id/follow` (protected)

### Admin (admin only)
- `GET /api/admin/dashboard`
- `GET /api/admin/users` — with search + pagination
- `PUT /api/admin/users/:id` — role, active, premium
- `GET /api/admin/songs/pending`
- `POST /api/admin/songs/:id/approve`
- `POST /api/admin/songs/:id/reject`
- `GET /api/admin/activity`

---

## 🎨 Design System

- **Primary bg**: `#121212` (Deep Charcoal)
- **Surface**: `#1E1E1E` (Elevated Grey)
- **Accent**: `#1DB954` (Neon Green)
- **Accent alt**: `#BB86FC` (Soft Violet)
- **Text**: `#FFFFFF` / `#B3B3B3`
- **Dark/Light** mode toggle (persisted in localStorage)

---

## 📝 Notes

- Audio files are stored in `backend/uploads/songs/` (up to 50MB)
- Images are stored in `backend/uploads/covers/` and `uploads/avatars/`
- All uploads are served as static files at `/uploads/...`
- Songs require admin approval before going live
- For production, consider using Cloudinary for file storage and MongoDB Atlas
