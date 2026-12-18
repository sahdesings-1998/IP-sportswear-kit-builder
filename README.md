# IPSPORTS Custom Kit Builder — MERN Stack

A full-stack MERN (MongoDB, Express.js, React.js, Node.js — JavaScript only) custom sportswear kit builder for Football, Rugby, Cricket, and Hockey.

## Project Structure

```text
├── client/                  # React + Vite + Tailwind frontend (Vercel)
│   ├── public/assets/       # Kit templates & brand logos
│   ├── src/                 # Components, Context, API services, Canvas engine
│   ├── .env.example
│   └── vercel.json
├── server/                  # Express + Mongoose REST API (Render)
│   ├── config/              # MongoDB connection
│   ├── controllers/         # Sports, Designs, Uploads, Enquiries
│   ├── middleware/          # Multer upload & error handling
│   ├── models/              # Mongoose schemas
│   ├── routes/              # REST endpoints
│   ├── seed/                # Auto-seeder for Sports & KitDesigns
│   ├── services/            # Local / Cloudinary file storage
│   └── .env.example
├── .env.example
├── .gitignore
├── package.json
└── render.yaml
```

## Local Development

1. Copy `.env.example` values into `server/.env` (uses `USE_MEMORY_DB=true` by default if no local MongoDB is running, or set `MONGODB_URI`).
2. Install dependencies:
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```
3. Start both servers:
   ```bash
   npm run dev
   ```
   - Client: `http://localhost:5173`
   - Server API: `http://localhost:5000/api`

## Deployment

### 1. Backend on Render (`server/`)
- Connect this GitHub repository to **Render** (either via `render.yaml` Blueprint or a new Web Service with **Root Directory** = `server`).
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- Set Environment Variables on Render:
  - `NODE_ENV=production`
  - `USE_MEMORY_DB=false`
  - `MONGODB_URI=<your MongoDB Atlas connection string>`
  - `CLIENT_URL=<your Vercel deployment URL, e.g. https://ipsports-builder.vercel.app>`
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` *(recommended for persistent uploads on Render)*

### 2. Frontend on Vercel (`client/`)
- Import this GitHub repository in **Vercel** and set **Root Directory** to `client`.
- Vercel will auto-detect **Vite** and use `client/vercel.json` for SPA routing (`/football`, `/rugby`, `/cricket`, `/hockey`).
- Set Environment Variable on Vercel:
  - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
