# MERN Ecommerce

Full-stack e-commerce app built with MongoDB, Express, React, and Node.js.

## Stack
- **Backend**: Express 5, Mongoose 9, JWT auth, ImageKit, PayNow
- **Frontend**: React 19, Vite 8, Redux Toolkit, React Router 7
- **Package manager**: pnpm

## Setup

### Backend
```bash
pnpm install
# create backend/config/config.env (see .env.example)
pnpm run dev
```

### Frontend
```bash
cd frontend
pnpm install
pnpm run dev
```

## Scripts (root)
- `pnpm run dev` — start backend with nodemon
- `pnpm run start` — start backend with node
- `pnpm run build` — build frontend

## Environment
See `backend/config/config.env` (gitignored). Required keys: `PORT`, `DB_URI`, `JWT_SECRET_KEY`, `JWT_EXPIRE`, `NODE_ENV`, `EXPIRE_COOKIE`, `SMTP_*`, `IMAGEKIT_*`, `PAYNOW_*`.