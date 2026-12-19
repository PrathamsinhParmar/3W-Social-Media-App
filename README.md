# Mini Social Post Application (MERN Stack)

A full-stack, mobile-first social feed web application inspired by the Social page of TaskPlanet. Users can sign up, log in, publish posts with text and/or images, browse a public paginated feed with infinite scroll, and like or comment on posts with instant optimistic UI updates.

---

## Tech Stack

- **Frontend:** React.js (Vite), React Router, Axios, Material UI (MUI), custom CSS (`global.css`)
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer (memory storage), Cloudinary, CORS, Helmet, `express-rate-limit`, `express-validator`
- **Database:** MongoDB Atlas (strictly **2 collections**: `users` and `posts` with embedded `likes` and `comments`)
- **Deployment:** Frontend on **Vercel**, Backend on **Render**, Database on **MongoDB Atlas**, Images on **Cloudinary**

---

## Repository Structure

```text
├── backend/
│   ├── src/
│   │   ├── config/         # db.js, cloudinary.js
│   │   ├── controllers/    # auth.controller.js, post.controller.js
│   │   ├── middleware/     # auth.js, upload.js, error.js, validate.js
│   │   ├── models/         # User.js, Post.js
│   │   ├── routes/         # auth.routes.js, post.routes.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/            # axios.js, auth.js, posts.js
│   │   ├── components/     # Navbar, BottomNav, PostCard, CreatePost, CommentSection, PostSkeleton, ProtectedRoute, EmptyState, ErrorBoundary
│   │   ├── context/        # AuthContext.jsx
│   │   ├── hooks/          # useInfiniteFeed.js
│   │   ├── pages/          # Feed.jsx, Login.jsx, Signup.jsx
│   │   ├── styles/         # global.css
│   │   ├── theme/          # theme.js (centralized colors, radii, fonts)
│   │   └── utils/          # timeAgo.js, validators.js
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
└── README.md
```

---

## Local Development Setup

### Prerequisites
- Node.js 18+ and npm
- MongoDB Atlas connection string
- Cloudinary account (free tier)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `MONGO_URI` | MongoDB Atlas URI | `mongodb+srv://...` |
| `JWT_SECRET` | Secret for signing 7-day JWTs | `super_long_random_string` |
| `CLIENT_URL` | Allowed CORS frontend origin | `http://localhost:5173` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `1234567890` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_api_secret` |

Start the backend:
```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Fill in `frontend/.env`:

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:5000/api` |

Start the frontend:
```bash
npm run dev
```

Open `http://localhost:5173`.

---

## API Documentation

Base URL: `/api`  
All responses follow `{ success: boolean, data: object | null, message: string }`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | No | Health check endpoint |
| `POST` | `/api/auth/signup` | No | Register user (`username`, `email`, `password`) → returns `{ token, user }` |
| `POST` | `/api/auth/login` | No | Login user (`email`, `password`) → returns `{ token, user }` |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user |
| `GET` | `/api/posts?page=1&limit=10` | No | Paginated public feed, newest first → `{ posts, page, totalPages, hasMore }` |
| `POST` | `/api/posts` | Bearer JWT | Create post (`multipart/form-data`: `text` and/or `image` ≤ 5MB jpg/png/webp) |
| `POST` | `/api/posts/:id/like` | Bearer JWT | Atomically toggle like for current user → `{ liked, likes, likesCount }` |
| `POST` | `/api/posts/:id/comments` | Bearer JWT | Atomically add comment (`text` ≤ 500 chars) → `{ comment, commentsCount }` |

---

## Deployment Guide

### 1. MongoDB Atlas
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, add `0.0.0.0/0` (or Render's outbound IPs) so Render can connect.
4. Click **Connect → Drivers** and copy the `mongodb+srv://...` connection string.

### 2. Cloudinary
1. Sign up for a free account at [Cloudinary](https://cloudinary.com/).
2. From the **Dashboard**, copy your **Cloud Name**, **API Key**, and **API Secret**.

### 3. Backend on Render
1. Create a new **Web Service** in [Render](https://render.com/) connected to your repository.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to `npm install`.
4. Set **Start Command** to `npm start`.
5. Add environment variables:
   - `NODE_ENV=production`
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLIENT_URL` (your deployed Vercel URL, e.g., `https://your-app.vercel.app`)
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
6. Note: Render's free tier spins down after inactivity, so the first request after a pause may experience a ~30–50s cold start.

### 4. Frontend on Vercel
1. Import the repository in [Vercel](https://vercel.com/).
2. Set **Root Directory** to `frontend`.
3. Add environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
4. `frontend/vercel.json` is already configured with a catch-all rewrite to `/index.html` so React Router routes (`/login`, `/signup`) work on direct page refresh.
5. Deploy!

