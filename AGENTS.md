# AGENTS.md

## Project structure
- **monorepo**: `backend/` (Node.js/Express) + `frontend/` (React/Vite)
- **entrypoints**: `backend/src/index.js` | `frontend/src/main.jsx`
- **DB**: MySQL 8 via Sequelize ORM, **auto-syncs on startup** (`sync({alter:true})`) — no migration files
- **proposal**: `proposal-oop.tex` | `proposal-oop.pdf` — LaTeX proposal untuk tugas kuliah Pemrograman Berorientasi Objek

## Key commands

| Where | Command | Purpose |
|-------|---------|---------|
| `/backend` | `npm start` | Production (node) |
| `/backend` | `npm run dev` | Dev with nodemon |
| `/frontend` | `npm run dev` | Vite dev server (port 5173) |
| `/frontend` | `npm run build` | Production build to `dist/` |

**No test, lint, or typecheck scripts exist.**

## Dev workflow (without Docker)
1. Start MySQL via Docker (`docker compose up -d mysql`, port 3307) atau MySQL lokal port 3306
2. `cp .env.example .env` — change `MYSQL_HOST` to `localhost`
3. `cd backend && npm run dev`
4. `cd frontend && npm run dev` — proxies `/api` and `/uploads` to `localhost:5000`

## Architecture notes
- **Auth**: `Bearer <JWT>` header → `auth.js` finds user by `decoded.id` → sets `req.user`
- **Login**: menggunakan **username** (bukan email)
- **Roles**: semua user adalah `admin` dengan akses penuh (role system dihapus, user management page dihapus)
- **Image upload**: Multer → `backend/uploads/items/`, max 2MB, only JPG/PNG/WEBP, required on create
- **Serving uploads**: Express `static('/uploads')` on dev, Nginx proxy on Docker
- **WhatsApp (Waha)**: sends to all active users (users table) via REST `POST /api/sendText` with `X-API-Key`
- **Notification scheduler**: starts on server boot, runs every 30 min, checks low stock + overdue loans. Deduplicates by checking last 24h
- **Vite proxy**: dev server proxies `/api/*` and `/uploads/*` to backend at `localhost:5000`

## Frontend routing (React Router v6)
```
/       → Layout (sidebar + navbar) wraps all authenticated routes:
  /, /items, /items/add, /items/:id/edit, /categories,
  /transactions, /loans, /loans/add,
  /notifications, /reports
```

**Removed routes:** `/checkin`, `/checkout`, `/users`, `/login` (sudah dihapus)

## Docker Compose
- MySQL on **3307** (not 3306), with `healthcheck`
- Waha on **3002** — **must scan QR code** at `http://localhost:3002` on first run
- Backend on **5000**
- Frontend (Nginx) on **80**

## State management
- **Zustand** store `authStore`: persists `token` and `user` to localStorage
- Axios interceptor auto-attaches `Bearer` token and redirects to `/login` on 401

## Perubahan Terbaru (yang sudah dihapus/diubah)
- **Check-in/Check-out**: fitur dihapus dari frontend dan backend (files `CheckIn.jsx`, `CheckOut.jsx` dihapus, routes dihapus, controller methods dihapus)
- **SKU field**: kolom SKU dihapus dari form ItemForm (tambah/edit barang)
- **User management**: halaman `/users` dihapus dari frontend, menu "Pengguna" dihapus dari sidebar
- **Role system**: semua user di-set sebagai `admin` (default role diubah dari `staff` ke `admin`)
- **roleCheck middleware**: file `backend/src/middlewares/roleCheck.js` dihapus (dead code)
- **Auth middleware**: tidak ada fallback ke first active user jika tidak ada token (development convenience dihapus)

## Proposal (Tugas Kuliah OOP)
- **File**: `proposal-oop.tex` (sumber LaTeX), `proposal-oop.pdf` (hasil compile)
- **Diagram**: `diagram.png` (UML Class Diagram dari Mermaid Chart)
- **Logo**: `logo universitas.png` (Universitas Darussalam Gontor)
- **Compile**: jalankan `tectonic proposal-oop.tex` untuk generate PDF
- **Tool**: menggunakan tectonic (diinstal di `~/.local/bin/tectonic`)
- **Konsep OOP yang dibahas**: Class & Object, Encapsulation, Abstraction, Inheritance, Polymorphism, Exception Handling
- **Topik**: "Rancang Bangun Sistem Manajemen Perlengkapan Berbasis Web Menggunakan Paradigma Object-Oriented Programming (OOP)"
- **Penulis**: Muhammad Rasya Naufal Khadafi (462025611050)
- **Universitas**: Universitas Darussalam Gontor
- **Dosen**: Al-Ustadz Wahid Alfaridsi Achmad Zein, M.Kom.

## GitHub
- **Repo**: https://github.com/Rasya135MRNK/aplikasi_manajemen_perlengkapan
- **Auth**: Gunakan Personal Access Token (PAT) untuk push
- **Remote URL pattern**: `https://<TOKEN>@github.com/Rasya135MRNK/aplikasi_manajemen_perlengkapan.git`
- **Setelah push**: selalu bersihkan token dari remote URL

## Gotchas
- `.env` is gitignored; always `cp .env.example .env` before running
- Uploads are stored inside the container by default — use Docker volume `uploads_data` for persistence
- User passwords are hashed via Sequelize `beforeCreate` hook (bcryptjs, salt rounds 10)
- No seed data — first user must be created manually via DB or API
- `fetch()` in `waha.js` uses native Node.js fetch (available from Node 18+)
- Diagram PNG berukuran besar (5479x4495 px), gunakan `width=\textwidth` saat include di LaTeX
