# NoteVault

A private notes-distribution site. Only the admin uploads PDF notes. Students request access to each subject, the admin approves or rejects, and approved users can view the PDFs in the browser and download them.

## Features

- **Admin-only uploads** of PDF notes, organised by subject, with drag-and-drop ordering
- **Access requests per subject**: pending, approved or rejected, with a cooldown before re-requesting after a rejection
- **Protected PDFs**: files are never served publicly, only through access-checked routes
- **In-browser PDF viewer** with fixed pages and left/right arrow-key navigation, plus download
- **Search** across subjects
- **Auth**: email and password, Google Sign-In, forgot/reset password by email
- **Profile page**: username, bio, avatar, set or change password
- **Admin dashboard**: requests table (with avatars), subjects, uploads
- **3D landing page** built with React Three Fiber

## Screenshots

### Authentication

<p align="center">
  <img src="output/login.png" alt="Login" width="48%" />
  <img src="output/register.png" alt="Register" width="48%" />
</p>

### User pages

<p align="center">
  <img src="output/user/home.png" alt="Home" width="96%" />
</p>

<p align="center">
  <img src="output/user/req.png" alt="Request access" width="48%" />
  <img src="output/user/user-req-status.png" alt="My request status" width="48%" />
</p>

<p align="center">
  <img src="output/user/notes-pdf.png" alt="Notes list" width="48%" />
  <img src="output/user/notes-view.png" alt="PDF viewer" width="48%" />
</p>

<p align="center">
  <img src="output/user/edit-profile.png" alt="Edit profile" width="96%" />
</p>

### Admin pages

<p align="center">
  <img src="output/admin/admin-dashbaord.png" alt="Admin dashboard" width="96%" />
</p>

<p align="center">
  <img src="output/admin/admin-req.png" alt="Admin requests" width="48%" />
  <img src="output/admin/admin-sub.png" alt="Admin subjects" width="48%" />
</p>

<p align="center">
  <img src="output/admin/admin-upload.png" alt="Admin upload" width="96%" />
</p>

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS v3, React Three Fiber / three.js, react-router, react-pdf, react-dropzone, dnd-kit, lucide-react |
| Backend | Node.js, Express, Mongoose, JWT, bcryptjs, multer, nodemailer, google-auth-library |
| Database | MongoDB (local) |

## Requirements

- Node.js 18 or newer (`node -v`)
- MongoDB Community Server running locally
- mongosh (optional, for inspecting the database)

On a Mac with Homebrew:

```bash
brew tap mongodb/brew
brew install mongodb-community mongosh
brew services start mongodb-community
```

## Setup

The project has two folders, `backend/` and `frontend/`. Each needs its own `.env`.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:

```dotenv
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/notevault
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=<random string, see below>
JWT_EXPIRES_IN=7d
ACCESS_REQUEST_COOLDOWN_HOURS=24

GOOGLE_CLIENT_ID=<your Google OAuth client id>

# Optional. Leave SMTP_HOST empty to print reset links in the backend terminal.
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=NoteVault <onboarding@resend.dev>
```

Generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Start it:

```bash
npm run dev
```

Expected output:

```
MongoDB connected: 127.0.0.1
NoteVault API running on http://localhost:5001
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5001/api
VITE_GOOGLE_CLIENT_ID=<same Google client id as the backend>
```

Start it:

```bash
npm run dev
```

Open **http://localhost:5173**.

## Running it each day

```text
1. brew services start mongodb-community
2. Terminal 1:  cd backend  && npm run dev
3. Terminal 2:  cd frontend && npm run dev
4. Open http://localhost:5173
```

Stop with `Ctrl + C` in each terminal. MongoDB can stay running in the background.

## Create the admin account

1. Register a normal account on the site.
2. Open the Mongo shell and promote it:

   ```bash
   mongosh "mongodb://127.0.0.1:27017"
   ```
   ```js
   use notevault
   db.users.updateOne({ email: "your@email.com" }, { $set: { isAdmin: true } })
   ```
3. Log out and back in. An **Admin** link appears in the navbar.

## Google Sign-In (optional)

1. Create a project at [console.cloud.google.com](https://console.cloud.google.com).
2. Finish the consent screen setup (External).
3. Create an OAuth client of type **Web application**.
4. Add `http://localhost:5173` under **Authorized JavaScript origins**.
5. Put the Client ID in both `.env` files. The client secret is not used.

Without a Client ID the Google button won't work, but email and password login still does.

## Password reset emails

- With `SMTP_HOST` empty, the reset link is printed in the **backend terminal**. Copy it into the browser.
- With Resend's free tier, emails only reach the address you signed up with until you verify a domain.

## Try the full flow

1. Register a user and request access to a subject.
2. Log in as admin, go to `/admin/requests` and approve.
3. Upload PDFs at `/admin/upload` and drag them into order.
4. Log in as the user, open the subject, then view or download the notes.
5. In the viewer, use the left and right arrow keys to change pages.

## Troubleshooting

| Problem | Fix |
|---|---|
| `MONGO_URI is not set` | `.env` is missing or empty. Copy `.env.example` and fill it in. |
| MongoDB connection failed | Run `brew services start mongodb-community`. |
| 403 on `localhost:5000` | macOS AirPlay uses port 5000. Keep `PORT=5001`. |
| CORS error in the console | `CLIENT_ORIGIN` must exactly match the frontend address. |
| Changes to `.env` ignored | Restart both servers. They read `.env` only at startup. |
| Blank white screen | Open the browser console and read the error. |
| Stale data or `304` responses | Hard refresh with `Cmd + Shift + R`. |
| PDF returns 404 | The file is missing from `backend/uploads/`. Delete the note and re-upload. |
| Google button error | Confirm `http://localhost:5173` is in Authorized JavaScript origins. |
| `E11000 duplicate key ... googleId` | In mongosh: `db.users.dropIndex("googleId_1")` then `db.users.updateMany({ googleId: null }, { $unset: { googleId: "" } })`, then restart the backend. |
| `show dbs` doesn't list `notevault` | The database appears only after the first write. Also check the server is running and you connected to `127.0.0.1:27017`. |

## Project structure

```text
backend/
  src/
    config/        db, constants, upload settings
    controllers/   auth, subject, note, accessRequest
    middleware/    auth (protect, requireAdmin, optionalAuth)
    models/        User, Subject, Note, AccessRequest
    routes/        auth, subject, note, admin, health
    utils/         token, email
  uploads/         PDFs and avatars (not committed)

output/            screenshots used in this README
  admin/           dashboard, requests, subjects, upload
  user/            home, request, status, notes, viewer, profile
  login.png, register.png

frontend/
  src/
    api/           fetch wrapper
    context/       AuthContext
    components/    shared, home, subject, admin, ui
    pages/         user pages and pages/admin
```

## Security notes

- Never commit `.env` files. Both are in `.gitignore`.
- PDFs are streamed only after a login and access check. They are not in a public folder.
- Use a new random `JWT_SECRET` and rotate any key that has ever been pasted into a chat or committed.