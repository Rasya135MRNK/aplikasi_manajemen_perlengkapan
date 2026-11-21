# AGENTS.md

## Project structure
- **monorepo**: `backend/` (Node.js/Express) + `frontend/` (React/Vite)
- **entrypoints**: `backend/src/index.js` | `frontend/src/main.jsx`
- **DB**: MySQL 8 via Sequelize ORM, **auto-syncs on startup** (`sync({alter:true})`) — no migration files
- **proposal**: `proposal-oop.tex` | `proposal-oop.pdf` — LaTeX proposal untuk tugas kuliah Pemrograman Berorientasi Objek
- **jurnal**: `jurnal-uts-baso.tex` (LaTeX) | `jurnal-uts-baso.pdf` | `jurnal-uts-baso.docx` — jurnal UTS kelompok Baso tentang sistem pendataan inventaris perlengkapan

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

### Akses dari jaringan lokal (LAN/WiFi)
- Vite bind ke `0.0.0.0` (`host: true` di `vite.config.js`), sehingga app bisa diakses dari perangkat lain di WiFi yang sama
- Buka `http://<IP_WIFI>:5173` dari browser perangkat lain (contoh: `http://192.168.9.9:5173`)
- IP WiFi主机 bisa dicek dengan `hostname -I` atau `ip -4 addr show`
- Backend Express juga sudah bind `*:5000` (semua interface) sehingga proxy Vite tetap bekerja
- Firewall: pastikan port `5173` tidak diblokir (`ufw allow 5173/tcp` jika perlu)

## Architecture notes
- **Auth**: `Bearer <JWT>` header → `auth.js` finds user by `decoded.id` → sets `req.user`
- **Login**: menggunakan **username** (bukan email)
- **Roles**: semua user adalah `admin` dengan akses penuh (role system dihapus, user management page dihapus)
- **Image upload**: Multer → `backend/uploads/items/`, max 20MB, only JPG/PNG/WEBP, required on create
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
- **Transaksi (repurpose)**: tabel `transactions` kini terisi otomatis dari aktivitas peminjaman — `check_out` saat pinjam dibuat, `check_in` saat barang dikembalikan (dibuat di `loanController.js`). Halaman `/transactions`, dashboard, dan laporan jadi menampilkan data nyata. Guard double-return: `if (loan.status !== 'borrowed')` → 400 `Item already returned`
- **Rename Transaksi → Riwayat Peminjaman**: label di `Sidebar.jsx`, `Transactions.jsx`, `Dashboard.jsx`, `Reports.jsx`; urutan sidebar: Dashboard → Barang → Kategori → Peminjaman → Riwayat Peminjaman → Notifikasi → Laporan
- **Upload 20MB + kamera**: batas upload dinaikkan ke 20MB di `backend/src/middlewares/upload.js`; form `ItemForm.jsx` punya opsi galeri (`📁`) & kamera (`📷`, `capture="environment"`), foto wajib saat tambah barang
- **Vite LAN/WiFi**: `host: true` di `frontend/vite.config.js` — app bisa diakses dari `http://<IP_WIFI>:5173`
- **Jurnal UTS dibuat** (lihat section "Jurnal UTS" di bawah)
- **Check-in/Check-out**: fitur manual dihapus dari frontend dan backend (files `CheckIn.jsx`, `CheckOut.jsx` dihapus, controller methods dihapus)
- **SKU field**: kolom SKU dihapus dari form ItemForm (tambah/edit barang)
- **User management**: halaman `/users` dihapus dari frontend, menu "Pengguna" dihapus dari sidebar
- **Role system**: semua user di-set sebagai `admin` (default role diubah dari `staff` ke `admin`)
- **roleCheck middleware**: file `backend/src/middlewares/roleCheck.js` dihapus (dead code)
- **Auth middleware**: ada fallback ke first active user jika tidak ada token (development convenience — belum dihapus, perlu diperhatikan keamanannya)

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

## Jurnal UTS (Kelompok Baso)
- **File**: `jurnal-uts-baso.tex` (sumber LaTeX), `jurnal-uts-baso.pdf` (hasil compile), `jurnal-uts-baso.docx` (versi Word via pandoc)
- **Referensi format**: `UTS_Kelompok Baso_Sistem Pendataan Inventaris Alat Servis.pdf` (sumber asli yang diselaraskan) dan `contoh jurnal.pdf` (contoh jurnal kampus)
- **Topik**: "Implementasi Arsitektur MySQL pada Sistem Pendataan Inventaris Perlengkapan Menggunakan Metode Benchmarking Sistem Manajemen Aset Existing"
- **Penulis**: Muhammad Rasya Naufal Khadafi, Rajendra Arga, Baso Akbar, Fardan — Teknik Informatika, Universitas Darussalam Gontor
- **Struktur**: Abstrak (ID+EN) → 1 Pendahuluan → 2 Tinjauan Pustaka → 3 Metode (benchmarking Snipe-IT/Odoo/Sortly) → 4 Hasil & Pembahasan (4.1 kebutuhan, 4.2 arsitektur, 4.3 UML, 4.4 ERD, 4.5 UI, 4.6 Pengujian) → 5 Kesimpulan & Saran → Daftar Pustaka
- **Diagram**: `diagrams/erd-pendataan.{mmd,png}`, `diagrams/diagram-usecase.{mmd,png}`, `diagrams/diagram-activity.{mmd,png}`, `diagrams/diagram-waterfall.{mmd,png}` (SDLC) — render Mermaid via mermaid-cli
- **Screenshot UI**: `jurnal-screenshots/*.png` (9 halaman: dashboard, items, item-add, categories, loans, loan-add, riwayat, notifications, reports)
- **Compile PDF**: `~/.local/bin/tectonic jurnal-uts-baso.tex`
- **Generate DOCX**: `~/.local/bin/pandoc jurnal-uts-baso.tex -o jurnal-uts-baso.docx --extract-media=media` (gambar di-extract ke folder `media/`)
- **Pengujian**: sub-bab 4.6 = black box testing 16 skenario terhadap API nyata (semua Lulus, data uji dibersihkan)
- **Width gambar** (sudah disesuaikan agar tidak overflow, mengikuti `jurnal-uts-baso-dikit lagi fix.pdf` hasil edit Google Docs): usecase `0.62`, activity `0.55`, erd `0.92`, screenshot UI `0.88` (\textwidth)
- **Catatan**: `jurnal-uts-baso-dikit lagi fix.pdf` = versi yang user perbaiki manual di Google Docs (diagram diperkecil); jangan ditimpa

## Rangkuman & Slide Presentasi (Sidang)
- **File**: `rangkuman-jurnal.md` (sumber), `rangkuman-jurnal.docx` (via pandoc), `slide-jurnal.pptx` (20 slide 16:9, speaker notes per slide)
- **Rangkuman**: penjelasan per bab (Abstrak, 1–5), poin bicara, prediksi pertanyaan + jawaban, Lampiran peta slide (20 slide)
- **Slide**: cover → outline → abstrak/tujuan → latar belakang & gap → tinjauan pustaka → metode (benchmarking, waterfall) → arsitektur → UML (usecase, activity) → ERD → kebutuhan fungsional → 9 UI screenshots → pengujian → kesimpulan/saran → penutup
- **Generate PPTX**: `python3 /tmp/opencode/build_slides.py` (python-pptx 1.0.2 diinstall via `pip install --user --break-system-packages python-pptx`; script sementara di `/tmp`, belum masuk repo)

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
- **Tools**: tectonic & pandoc di `~/.local/bin/`; render Mermaid via `npx @mermaid-js/mermaid-cli` dengan `PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable`
