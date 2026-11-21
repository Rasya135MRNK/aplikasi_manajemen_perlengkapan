# Naskah Presentasi — Laporan Progres

Berikut adalah teks penjelasan (speaker notes) untuk setiap slide presentasi laporan progres.

---

## Slide 1: Cover

Assalamu'alaikum warahmatullahi wabarakatuh.

Perkenalkan, saya Muhammad Rasya Naufal Khadafi dengan NIM 462025611050, dan rekan saya Baso Akbar dengan NIM 462025611066. Kami dari Program Studi Teknik Informatika, kelas 3A3, Universitas Darussalam Gontor. Di bawah bimbingan Al-Ustadz Wahid Alfaridsi Achmad Zein, M.Kom.

Pada kesempatan ini, kami akan menyampaikan laporan progres dari proyek kami yang berjudul **"Rancang Bangun Sistem Manajemen Perlengkapan Berbasis Web Menggunakan Paradigma Object-Oriented Programming"**.

---

## Slide 2: Latar Belakang

Pengelolaan inventaris barang di suatu instansi atau organisasi sering kali masih dilakukan secara manual — ada yang masih pakai buku catatan, ada yang pakai spreadsheet. Masalah utamanya adalah:

1. **Human error** — kesalahan input数据 sering terjadi karena tidak ada validasi sistem.
2. **Redundansi data** — data yang sama ditulis berulang di tempat berbeda.
3. **Hilangnya riwayat** — tidak ada jejak siapa yang meminjam barang dan kapan dikembalikan.
4. **Notifikasi manual** — stok menipis atau barang terlambat dikembalikan baru diketahui setelah dicek satu per satu.

Solusi yang kami tawarkan adalah membangun aplikasi web dengan arsitektur REST API yang menggunakan paradigma OOP agar kode-nya modular dan mudah dipelihara. Untuk notifikasi, kami integrasikan WhatsApp melalui Waha Gateway supaya admin bisa langsung menerima peringatan di HP-nya. Seluruh sistem di-deploy menggunakan Docker agar terisolasi dan mudah dijalankan di mana saja.

Untuk stack teknologinya, kami menggunakan React dengan Vite dan Tailwind CSS di frontend, Node.js dengan Express.js dan Sequelize ORM di backend, MySQL 8 sebagai basis data, dan Docker Compose untuk deployment.

---

## Slide 3: Tujuan Sistem

Ada 4 tujuan utama yang ingin dicapai dari pengembangan aplikasi ini:

1. **Mengelola data secara efisien dan real-time** — barang, kategori, dan peminjaman bisa dikelola langsung dari browser, tanpa perlu spreadsheets atau buku catatan.

2. **Notifikasi otomatis via WhatsApp** — ketika stok barang mencapai batas minimal atau peminjaman sudah melewati tenggat, sistem otomatis mengirim pesan WhatsApp ke admin yang terdaftar.

3. **Dashboard dan laporan transparan** — admin bisa melihat ringkasan jumlah barang, stok menipis, peminjaman aktif, dan bisa membuat laporan berdasarkan filter tanggal atau kategori.

4. **Arsitektur OOP yang terstruktur** — kami menerapkan empat pilar OOP: Encapsulation untuk menyembunyikan data sensitif, Abstraction untuk menyederhanakan kompleksitas, Inheritance untuk kode yang DRY, dan Polymorphism untuk fleksibilitas. Ditambah Exception Handling untuk menjaga stabilitas sistem.

---

## Slide 4: Entity Relationship Diagram (ERD)

Berikut adalah ERD yang menggambarkan struktur data dalam sistem kami. Terdapat **6 entitas utama** yang saling berelasi:

- **Users** berelasi 1:N dengan **Transactions**, **Loans**, dan **Notifications** — artinya setiap transaksi, peminjaman, dan notifikasi mencatat siapa admin yang melakukan atau menerima.

- **Categories** berelasi 1:N dengan **Items** — satu kategori bisa memiliki banyak barang, tapi setiap barang hanya masuk dalam satu kategori.

- **Items** berelasi 1:N dengan **Transactions**, **Loans**, dan **Notifications** — riwayat perpindahan, peminjaman, dan notifikasi semuanya terhubung ke barang tertentu.

Secara keseluruhan terdapat 7 relasi yang memastikan seluruh data saling terhubung dan tidak terjadi redundansi.

---

## Slide 5: Struktur Database

Sistem kami menggunakan MySQL 8 dengan 6 tabel berikut:

1. **Users** — menyimpan data admin: nama, username untuk login, password yang sudah di-hash dengan bcrypt, role, nomor WhatsApp untuk notifikasi, dan status aktif.

2. **Categories** — nama kategori dan deskripsi. Setiap kategori memiliki jumlah item yang dihitung otomatis.

3. **Items** — barang inventaris: nama, ID kategori sebagai foreign key, deskripsi, stok saat ini, stok minimal sebagai batas notifikasi, satuan, dan path gambar barang.

4. **Transactions** — log perubahan stok: ID barang, jenis transaksi (check_in atau check_out), jumlah, ID admin yang melakukan, dan catatan. Transaksi ini terisi otomatis saat barang dipinjam atau dikembalikan.

5. **Loans** — data peminjaman: ID barang, ID admin pembuat, nama peminjam, nomor HP peminjam, jumlah yang dipinjam, tanggal pinjam, tenggat, tanggal kembali, status (borrowed/returned/overdue), dan catatan.

6. **Notifications** — log notifikasi WhatsApp: ID barang, ID penerima, jenis notifikasi (low_stock atau overdue_loan), pesan, nomor tujuan, waktu kirim, status baca, dan status pengiriman.

Semua tabel memiliki foreign key yang memastikan integritas data antar entitas.

---

## Slide 6: Implementasi Program

Arsitektur sistem kami terdiri dari 4 layer:

**Frontend** menggunakan React 19 dengan Vite sebagai build tool, Tailwind CSS untuk styling, dan Zustand untuk state management. Auth token JWT disimpan di localStorage dan otomatis dikirim di setiap request melalui Axios interceptor.

**Backend** menggunakan Node.js dengan Express.js sebagai REST API server, dan Sequelize ORM untuk berinteraksi dengan database.

**Database** MySQL 8 dengan auto-sync menggunakan `sequelize.sync({ alter: true })` — artinya setiap kali server dijalankan, struktur tabel otomatis disesuaikan dengan model tanpa perlu migrasi manual.

**Notifikasi** dijalankan oleh scheduler yang berjalan setiap 30 menit, memeriksa stok menipis dan peminjaman terlambat, lalu mengirim WhatsApp via Waha Gateway.

Untuk tampilan UI-nya, bisa dilihat screenshot di sebelah kanan: halaman Dashboard menampilkan 4 kartu statistik, halaman Barang menampilkan daftar dengan gambar dan indikator stok, dan halaman Peminjaman menampilkan daftar peminjaman dengan filter status.

---

## Slide 7: Demo CRUD — Fitur Utama

Berikut adalah screenshot dari fitur-fitur utama aplikasi kami:

1. **Tambah Barang** — form untuk menambah barang baru dengan fields nama, kategori, deskripsi, stok, stok minimal, satuan, dan upload gambar. Gambar barang wajib diunggah saat pembuatan, bisa dari galeri atau kamera.

2. **Kategori** — halaman manajemen kategori yang menampilkan jumlah barang di setiap kategori. Ada fitur tambah dan edit melalui modal dialog, serta hapus dengan proteksi — kategori yang masih memiliki barang tidak bisa dihapus.

3. **Buat Peminjaman** — form untuk membuat peminjaman baru. Admin memilih barang yang stoknya lebih dari 0, mengisi data peminjam, jumlah yang dipinjam, tanggal pinjam, dan tenggat. Saat peminjaman dibuat, stok otomatis berkurang dan transaksi check_out tercatat.

4. **Riwayat Transaksi** — halaman read-only yang menampilkan seluruh riwayat perubahan stok. Setiap baris mencatat barang, jenis transaksi (masuk/keluar), jumlah, dan catatan. Data ini terisi otomatis dari aktivitas peminjaman dan pengembalian.

5. **Notifikasi** — daftar notifikasi yang dikirim oleh sistem. Admin bisa menandai notifikasi sebagai sudah dibaca. Badge notifikasi di navbar memperbarui jumlah notifikasi belum dibaca setiap 30 detik.

6. **Laporan** — tiga jenis laporan dalam bentuk tab: laporan stok semua barang, laporan transaksi dengan filter tanggal dan jenis, serta laporan peminjaman dengan filter tanggal dan status. Semua laporan bisa diekspor ke CSV.

---

## Slide 8: Kesimpulan

Sebagai kesimpulan, aplikasi Manajemen Perlengkapan yang kami bangun sudah menyelesaikan **10 fitur utama**:

- Autentikasi JWT dengan login via username
- Manajemen Barang dengan CRUD dan upload foto
- Manajemen Kategori dengan proteksi hapus
- Peminjaman dan Pengembalian dengan deteksi overdue otomatis
- Riwayat Transaksi yang tercatat otomatis
- Dashboard dengan 4 kartu statistik
- Laporan dengan 3 tab, filter, dan export CSV
- Notifikasi WhatsApp via Waha Gateway dengan scheduler 30 menit
- Responsive layout untuk mobile dan desktop
- Docker deployment dengan 4 service

Untuk pengembangan ke depan, ada **4 rencana** yang belum terimplementasi:

1. **Manajemen Pengguna** — halaman /users untuk melihat daftar pengguna dan mengubah status aktif/nonaktif
2. **Ekspor Laporan PDF** — menambahkan opsi cetak laporan dalam format PDF sebagai pelengkap CSV
3. **Notifikasi WebSocket** — mengganti mekanisme polling 30 detik dengan koneksi real-time WebSocket
4. **Seed Data Otomatis** — script seeder yang mengisi data awal saat aplikasi pertama kali dijalankan

Sekian laporan progres dari kami. Terima kasih atas perhatiannya. Kami terbuka untuk pertanyaan.

Wassalamu'alaikum warahmatullahi wabarakatuh.
