# Rangkuman Jurnal: Implementasi Arsitektur MySQL pada Sistem Pendataan Inventaris Perlengkapan

**Penulis**: Muhammad Rasya Naufal Khadafi, Rajendra Arga, Baso Akbar, Fardan
**Prodi**: Teknik Informatika, Universitas Darussalam Gontor
**Topik**: Rancang bangun sistem informasi manajemen inventaris perlengkapan berbasis web dengan metode benchmarking (Snipe-IT, Odoo, Sortly) dan basis data MySQL.

Dokumen ini berisi penjelasan singkat **setiap bab jurnal**, **poin bicara** untuk presentasi/sidang, dan **prediksi pertanyaan** beserta jawaban singkat.

---

## 1. Abstrak

**Inti (3 kalimat):**
1. Masalah: pengelolaan inventaris perlengkapan sering tidak terstruktur (pencatatan manual) → redundansi data, kesalahan input, hilangnya riwayat peminjaman.
2. Solusi: bangun sistem informasi inventaris kustom berbasis web yang dioptimalkan lewat **benchmarking** fitur esensial Snipe-IT (pelacakan aset), Odoo (logika pengadaan), dan Sortly (visualisasi), dengan basis data **MySQL**.
3. Hasil: sistem yang lebih ringan, efektif, efisien, tanpa fitur berlebih (overkill), dan tepat sasaran untuk skala operasional menengah ke bawah.

**Poin bicara:**
- Sebutkan masalah inti dulu (kenapa sistem ini dibuat).
- Tekankan bahwa sistem tidak dibuat dari nol melainkan hasil **studi komparatif 3 aplikasi terkenal**.
- Tutup dengan klaim hasil: lebih ringan daripada ERP penuh.

**Prediksi pertanyaan:**
- *"Kenapa tidak langsung pakai Snipe-IT / Odoo saja?"* → Karena ketiganya dinilai kompleks, mahal, atau fitur berlebih (overkill) untuk skala kecil-menengah; sistem kustom diadopsi fitur esensialnya saja.

---

## 2. Bab 1 – Pendahuluan

### 1.1 Latar Belakang
- Transformasi digital menuntut efisiensi operasional, termasuk pengelolaan perlengkapan instansi.
- Inventaris meliputi: barang habis pakai, barang elektronik, peralatan pendukung yang dipinjamkan.
- Pendataan manual/spreadsheet menimbulkan: human error, redundansi data, hilangnya riwayat peminjaman, ketidakjelasan status barang.

### 1.2 Research Gap (Kesenjangan)
- Snipe-IT: unggul manajemen aset internal, tapi kurang fleksibel untuk barang sirkulasi cepat (peminjaman).
- Odoo: fitur masif (ERP), konfigurasi kompleks, overkill.
- Sortly: visual bagus, tapi relasi basis data terbatas tanpa biaya langganan tinggi.

### 1.3 Solusi
- Rancang bangun sistem kustom berbasis web + MySQL.
- Metode: **benchmarking** → adopsi logika pengadaan Odoo, presisi pelacakan Snipe-IT, kemudahan visual Sortly.

### 1.4 Tujuan (3)
1. Menganalisis perbandingan fitur & arsitektur basis data 3 platform.
2. Merancang skema MySQL yang memisahkan entitas barang, kategori, peminjaman, transaksi, notifikasi.
3. Menghasilkan sistem yang meminimalisir redundansi dan mempercepat pendataan.

**Poin bicara:**
- Jelaskan gap-nya dulu: "sistem eksisting tidak pas untuk skala kecil-menengah".
- Sebutkan 3 tujuan secara berurutan (analisis → desain → hasil).

**Prediksi pertanyaan:**
- *"Apa bedanya dengan aplikasi inventaris yang sudah ada?"* → Fokus ke alur peminjaman + notifikasi WhatsApp otomatis + foto barang, tiga hal yang diadopsi dari benchmarking.

---

## 3. Bab 2 – Tinjauan Pustaka

### 2.1 Penelitian Terdahulu (4 rujukan)
1. A. Rahman (2026): sistem inventaris sekolah berbasis web → efisiensi pendataan +40%.
2. A. Putri (2024): implementasi Odoo ERP di UKM → procurement kuat tapi kompleks bagi pengguna akhir.
3. A. T. Agung, dkk. (2019): Snipe-IT di kampus → unggul pelacakan barcode, kurang adaptif untuk barang sirkulasi cepat.
4. I. L. Nissa (2023): pentingnya UI visual & intuitif untuk meminimalisir human error.

### 2.2 Landasan Teori
- **2.2.1 Manajemen inventaris & aset**: proses merencanakan, mengorganisasi, mengendalikan aset.
- **2.2.2 Benchmarking**: studi komparatif terhadap best practices industri untuk mengadopsi fungsionalitas unggulan.
- **2.2.3 Arsitektur web & MySQL**: Client-Server, RDBMS mengurangi redundansi; Docker untuk isolasi lingkungan.
- **2.2.4 SDLC (Waterfall)**: fase berurutan analisis → desain → implementasi → pengujian.

**Poin bicara:**
- "Kami membandingkan dengan 4 penelitian terdahulu untuk menemukan celah (research gap)."
- Landasan teori dipakai sebagai dasar pemilihan metode dan arsitektur.

**Prediksi pertanyaan:**
- *"Kenapa memilih Waterfall, bukan Agile?"* → Cocok karena kebutuhan sistem sudah jelas/didefinisikan di awal dan terdokumentasi berurutan.
- *"Apa itu benchmarking?"* → Evaluasi sistematis membandingkan produk/layanan dengan praktik terbaik industri.

---

## 4. Bab 3 – Metode

### 3.1 Pengumpulan Data
- **Observasi**: amati alur pendataan manual untuk menemukan kendala.
- **Studi pustaka**: literatur + dokumentasi resmi Snipe-IT, Odoo, Sortly.

### 3.2 Benchmarking (analisis 3 sistem)
- **Snipe-IT**: asset tagging + check-in/check-out rigid → kelemahan: terlalu kaku, tidak ada peringatan stok otomatis.
- **Odoo**: auto-reorder (procurement rule) sangat baik → kelemahan: kompleks, butuh server tinggi, overkill.
- **Sortly**: visualisasi folder + foto intuitif → kelemahan: data tidak sepenuhnya milik pengguna (SaaS), fitur terkunci tier berbayar.

### 3.2.4 Sistem Kustom (Proposed System)
- Adopsi: presisi log Snipe-IT, visualisasi Sortly, rules pengadaan Odoo.
- Teknologi: **React (Vite) + Node.js (Express) + Sequelize + MySQL 8 + Docker**.
- Notifikasi: **WhatsApp (Waha)** otomatis untuk stok menipis & peminjaman terlambat (bukan Nodemailer).

### Tabel 1. Matriks Perbandingan (6 baris)
Fokus utama, kompleksitas setup, check-in/out, auto-reorder, foto barang, notifikasi → Sistem kustom unggul di semua baris (stok minimal + notifikasi, foto wajib, WhatsApp otomatis).

**Poin bicara:**
- Ceritakan **alur logis**: observasi masalah → bandingkan 3 produk → petakan fitur unggul → rancang sistem.
- Tunjukkan **Tabel 1** sebagai bukti komparasi.

**Prediksi pertanyaan:**
- *"Apa hasil benchmarking-nya?"* → Sebutkan 3 kelebihan yang diadopsi (log peminjaman dari Snipe-IT, auto-reorder dari Odoo, visual foto dari Sortly).
- *"Kenapa pakai WhatsApp, bukan email?"* → Karena notifikasi ditujukan ke admin internal secara real-time, WhatsApp lebih cepat dibaca daripada email.

---

## 5. Bab 4 – Hasil dan Pembahasan

### 4.1 Kebutuhan Fungsional
1. Catat barang + stok + stok minimal + **foto wajib**.
2. Peminjaman & pengembalian dengan **riwayat transaksi otomatis** (check-out/check-in).
3. **Notifikasi WhatsApp otomatis** (stok menipis, peminjaman terlambat).
4. Dashboard, riwayat, laporan untuk admin.

### 4.2 Arsitektur Teknologi
- Frontend: React (Vite) SPA.
- Backend: Node.js (Express) + Sequelize ORM + MySQL 8.
- Auth: JWT (login via username).
- Upload: Multer → `backend/uploads/items/` (JPG/PNG/WEBP, max 20MB, wajib).
- Produksi: Docker + Nginx.

### 4.3 UML
- **Use Case Diagram**: 2 aktor — Admin & Pengguna. Admin: Login (JWT), CRUD barang/kategori, buat peminjaman, proses pengembalian, lihat riwayat, lihat laporan, tandai notifikasi. Pengguna: buat peminjaman, proses pengembalian, lihat riwayat. Notifikasi WA stok menipis + terlambat dikirim otomatis sebagai layanan internal (bukan aktor "Sistem").
- **Activity Diagram**: alur peminjaman — cek stok → pinjam → stok berkurang → transaksi check-out → jika belum dikembalikan & belum jatuh tempo, menunggu; jika lewat jatuh tempo kirim notifikasi WA + status `overdue`; kembali → stok bertambah → transaksi check-in (status terlambat bila lewat jatuh tempo).

### 4.4 ERD (6 tabel)
`users`, `categories`, `items`, `transactions`, `loans`, `notifications`.
- Relasi: categories 1-N items; items 1-N transactions/loans/notifications; users 1-N transactions/loans/notifications (tiap transaksi, peminjaman, dan notifikasi menyimpan `userId`).
- Tujuan: mencegah redundansi, menjaga integritas riwayat.

### 4.5 DFD (Context Diagram & Level 1)
Dibuat dari implementasi nyata sistem (2 gambar):
- **Context Diagram (Level 0)** — `diagrams/diagram-dfd-context.png`: 1 proses "Sistem Manajemen Perlengkapan", 3 entitas eksternal (Admin, Waha/WhatsApp Gateway, Waktu/Timer). Admin → sistem (kredensial, data barang/kategori, peminjaman, pengembalian, permintaan laporan); sistem → Admin (token JWT, daftar barang, riwayat, laporan, notifikasi); sistem → Waha (pesan notifikasi); Waha → Admin (WhatsApp); Timer → sistem (pemicu periodik 30 menit).
- **DFD Level 1** — `diagrams/diagram-dfd-level1.png`: 6 proses + 6 data store:
  - `1.0 Autentikasi` ↔ D1 Users (verifikasi + token JWT)
  - `2.0 Kelola Barang & Kategori` ↔ D2 Items, D3 Categories (CRUD + foto)
  - `3.0 Peminjaman` → baca user aktif D1 (userId) → cek stok D2 → simpan ke D4 Loans → kurangi stok D2 → transaksi `check_out` D5
  - `4.0 Pengembalian` → baca user aktif D1 (userId) → update status D4 Loans → tambah stok D2 → transaksi `check_in` D5
  - `5.0 Notifikasi Otomatis` (dipicu entitas eksternal Timer tiap 30 menit) → baca nomor WA user D1, stok menipis D2, terlambat D4, cek dedup 24 jam D6 → kirim WA ke Waha → log ke D6 Notifications
  - `6.0 Dashboard & Laporan` → baca D2–D6 → ringkasan/laporan ke Admin

**Poin bicara:**
- Jelaskan alur data end-to-end di DFD: dari barang dicatat → dipinjam (stok turun + check_out) → dikembalikan (stok naik + check_in) → otomatis masuk riwayat.
- Tekankan bahwa DFD digambar dari **sistem asli yang berjalan**, bukan hanya konsep.

**Prediksi pertanyaan:**
- *"Apa bedanya DFD dengan ERD / Use Case?"* → ERD = struktur statis data; Use Case = siapa melakukan apa; DFD = kemana data mengalir antar proses, penyimpanan, dan entitas eksternal.
- *"Di mana notifikasi WA muncul di DFD?"* → Proses 5.0 dipicu Timer membaca D1 (nomor WA user), D2 (stok menipis), dan D4 (terlambat), mengirim ke entitas eksternal Waha, lalu log tersimpan ke D6 Notifications.

### 4.6 Implementasi UI (9 halaman)
Dashboard, daftar barang, tambah barang (dengan foto), kategori, daftar peminjaman, buat peminjaman, riwayat peminjaman, notifikasi, laporan.

### 4.7 Pengujian (Black Box, 18 skenario)
- Autentikasi: login salah ditolak (401); login valid → token JWT (200); akses API tanpa token ditolak (401 "Authentication required").
- Barang/kategori: CRUD, kategori duplikat ditolak, barang tanpa foto ditolak.
- Peminjaman: melebihi stok ditolak; valid berhasil; stok 5→3; transaksi check-out otomatis.
- Pengembalian: tepat waktu stok 3→5; **pinjaman `overdue` tetap bisa dikembalikan**; transaksi check-in; pengembalian ganda ditolak ("Item already returned").
- Dashboard, laporan, notifikasi: berhasil dimuat.
- **Hasil: 18/18 Lulus.**

**Poin bicara:**
- Jelaskan **alur data end-to-end**: dari barang ditambahkan → dipinjam → dikembalikan → tercatat otomatis.
- Soroti 3 hal pembeda: **autentikasi JWT wajib**, **transaksi otomatis**, dan **notifikasi WhatsApp**.
- Tutup dengan hasil pengujian: "semua skenario lulus, sistem siap pakai".

**Prediksi pertanyaan:**
- *"Bagaimana sistem tahu barang terlambat?"* → Scheduler berjalan tiap 30 menit, memeriksa loan dengan status `borrowed` dan `dueDate` sudah lewat, lalu mengirim WA.
- *"Apa itu transaksi check-out/check-in?"* → Check-out = barang keluar saat dipinjam; check-in = barang masuk saat dikembalikan; keduanya tercatat otomatis sebagai riwayat.
- *"Bagaimana cara cegah pengembalian ganda?"* → Guard di controller: jika loan sudah memiliki `returnDate`, kembalikan error 400 "Item already returned" (tetap mengizinkan pengembalian pinjaman `overdue` yang belum dikembalikan).
- *"Kenapa foto wajib?"* → Mengadopsi keunggulan visual Sortly, agar barang mudah dikenali dan mengurangi salah input.

---

## 6. Bab 5 – Kesimpulan dan Saran

### 5.1 Kesimpulan
- Benchmarking efektif untuk merumuskan arsitektur tepat sasaran.
- Sistem kustom berbasis web + MySQL berhasil: lebih ringan, tanpa overkill, terintegrasi (barang, kategori, peminjaman, riwayat, notifikasi).
- Notifikasi WhatsApp otomatis menambah nilai efisiensi operasional.

### 5.2 Saran
- Integrasi **Barcode/QR Code** via kamera smartphone.
- Pengembangan API lebih luas agar terhubung berbagai layanan pesan/sistem lain.

**Poin bicara:**
- Tutup dengan ringkasan 3 poin kesimpulan.
- Sampaikan saran sebagai arah pengembangan ke depan (bukan kekurangan fatal).

**Prediksi pertanyaan:**
- *"Apa kelemahan sistem ini?"* → Belum ada pemindai barcode/QR; API masih terbatas (sesuai saran). Bisa ditambahkan: laporan multi-periode, multi-role.

---

## 7. Daftar Pustaka
10 referensi: 4 penelitian terdahulu (inventaris, Odoo, Snipe-IT, UI), teori (manajemen inventaris, benchmarking, MySQL, SDLC/Waterfall, Pressman).

---

## Lampiran: Peta Slide PPT
| No Slide | Konten | Gambar |
|---|---|---|
| 1 | Cover | – |
| 2 | Outline | – |
| 3 | Abstrak & Tujuan | – |
| 4 | Latar Belakang & Research Gap | – |
| 5 | Tinjauan Pustaka | – |
| 6 | Metode – Benchmarking & Tabel 1 | – |
| 7 | Metode – SDLC Waterfall | `diagram-waterfall.png` |
| 8 | Arsitektur Sistem | – |
| 9 | UML – Use Case | `diagram-usecase.png` |
| 10 | UML – Activity | `diagram-activity.png` |
| 11 | ERD (6 tabel) | `erd-pendataan.png` |
| 12 | Kebutuhan Fungsional | – |
| 13–17 | Implementasi UI (9 halaman) | `jurnal-screenshots/*.png` |
| 18 | Pengujian Black Box (18 skenario) | – |
| 19 | Kesimpulan & Saran | – |
| 20 | Penutup / Q&A | – |
