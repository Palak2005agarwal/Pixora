# Pixora (Multi-User MVP)

Pixora now supports user accounts and JWT authentication.

## Stack
- Frontend: HTML/CSS/Vanilla JS
- Backend: Node.js + Express
- Database: MongoDB
- Auth: JWT + bcrypt password hashing

## Backend structure
- `server/server.js`
- `server/models/User.js`
- `server/models/Photo.js`
- `server/controllers/authController.js`
- `server/controllers/photoController.js`
- `server/routes/authRoutes.js`
- `server/routes/photoRoutes.js`
- `server/middleware/authMiddleware.js`
- `server/middleware/errorHandler.js`

## Environment variables (`server/.env`)
Use `server/.env.example` as template:
- `NODE_ENV`
- `PORT`
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CLIENT_ORIGIN`

## Auth API
- `POST /api/auth/register` → `{ username, email, password }`
- `POST /api/auth/login` → `{ email, password }`

## Photo API (protected)
- `GET /api/photos/my`
- `GET /api/photos/my?emotion=Calm`
- `POST /api/photos` (multipart: `emotion`, `caption`, plus `imageUrl` or `imageFile`)
- `DELETE /api/photos/:id` (only owner can delete)

## Frontend pages
- `index.html` (authenticated app)
- `login.html`
- `register.html`

## Run locally
1. Start MongoDB.
2. Backend:
   ```bash
   cd server
   cp .env.example .env
   npm install
   npm run dev
   ```
3. Frontend:
   ```bash
   python3 -m http.server 4173
   ```
4. Open `http://127.0.0.1:4173/register.html`, create account, then use app.

## Production deployment
- Backend: Render/Railway
- Frontend: Vercel/Netlify
- Set frontend meta API value in each HTML file:
  ```html
  <meta name="pixora-api-base" content="https://your-backend-domain/api" />
  ```
