# Penjelasan Implementasi OOP pada Aplikasi Sistem Manajemen Perlengkapan

> Panduan ini berisi penjelasan **implementasi nyata** konsep *Object-Oriented Programming* (OOP) pada kode program aplikasi ini, lengkap dengan lokasi file dan cuplikan kode aslinya. Dipakai untuk bahan presentasi/penjelasan ke dosen.
>
> **Perbedaan penting dengan proposal:** pada `proposal-oop.tex` sebagian kode masih berupa *ilustrasi konseptual* (gaya Java). Pada file ini semua contoh adalah **kode asli yang benar-benar berjalan** di project (JavaScript / Node.js + Sequelize ORM).

---

## Daftar Isi

1. [Konvensi Bahasa JavaScript](#0-konvensi-bahasa-javascript)
2. [Encapsulation (Enkapsulasi)](#1-encapsulation-enkapsulasi)
3. [Abstraction (Pengabstrakan)](#2-abstraction-pengabstrakan)
4. [Inheritance (Pewarisan)](#3-inheritance-pewarisan)
5. [Polymorphism (Polimorfisme)](#4-polymorphism-polimorfisme)
6. [Exception Handling (Bonus)](#5-exception-handling-bonus)
7. [Tabel Ringkasan](#6-tabel-ringkasan)
8. [Prediksi Pertanyaan Dosen + Jawaban](#7-prediksi-pertanyaan-dosen--jawaban)

---

## 0. Konvensi Bahasa JavaScript

Sebelum menjelaskan ke dosen, pahami dulu poin berikut supaya tidak salah kaprah:

- Aplikasi ini ditulis dalam **JavaScript (Node.js)**, bukan Java/C++. JavaScript adalah bahasa yang **berbasis prototype** (*prototype-based OOP*), bukan berbasis class murni.
- Namun JavaScript tetap mendukung 4 pilar OOP: enkapsulasi, abstraksi, pewarisan, dan polimorfisme — hanya caranya sedikit berbeda dari Java.
- Pewarisan di sini terjadi melalui **Sequelize ORM** (library database). Setiap model yang kita definisikan menjadi turunan dari *base class* `Model` milik Sequelize.

Poin ini bisa langsung disampaikan ke dosen agar tidak ada kesan "di aplikasi tidak ada class".

---

## 1. Encapsulation (Enkapsulasi)

### Definisi singkat
Enkapsulasi adalah penyembunyian detail/data internal sebuah objek, sehingga data hanya bisa diubah melalui method yang sudah ditentukan (data hiding + controlled access).

### Implementasi nyata di project

#### a) Menyembunyikan password dari response API
**Lokasi:** `backend/src/models/User.js:39-47`

```js
User.prototype.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

User.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.password;
  return values;
};
```

**Penjelasan teknis:**
- Saat data User dikirim ke client (mis. hasil login), Sequelize memanggil method `toJSON()`.
- Method ini menyalin seluruh atribut user, lalu **menghapus field `password`** sebelum dikirim.
- Akibatnya password (yang sudah di-hash) **tidak pernah bocor** keluar dari objek User — data internal tersembunyi dari dunia luar.
- Ini adalah contoh data hiding: atribut sensitif tidak bisa diakses langsung, hanya "bisa keluar" lewat representasi yang sudah disaring.

**Narasi untuk dosen:**
> "Di aplikasi ini, field `password` pada objek User di-enkapsulasi. Ketika objek user akan dikirim ke client melalui API, method `toJSON()` yang saya override akan otomatis menghapus password dari hasil serialisasi. Jadi meskipun di database password tersimpan (dan sudah di-hash dengan bcrypt), ia tidak pernah terekspos keluar objek."

#### b) Hash password dilakukan di dalam objek (hook `beforeCreate`)
**Lokasi:** `backend/src/models/User.js:32-36`

```js
const User = sequelize.define('User', {
  name:     { type: DataTypes.STRING(100), allowNull: false },
  username: { type: DataTypes.STRING(50),  allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },
  // ...
}, {
  hooks: {
    beforeCreate: async (user) => {
      user.password = await bcrypt.hash(user.password, 10);
    },
  },
});
```

**Penjelasan teknis:**
- Saat dipanggil `User.create({ password: 'rahasia' })`, sebelum data benar-benar disimpan, Sequelize menjalankan hook `beforeCreate` yang **otomatis mengenkripsi password** dengan bcrypt (salt rounds = 10).
- Pemanggil (controller) tidak perlu tahu proses enkripsi sama sekali — cukup menyerahkan password mentah, dan objek sendiri yang mengurusnya.
- Ini bentuk enkapsulasi: logika/proses internal dibungkus di dalam objek, pemanggil hanya melihat interface sederhana (`User.create`).

#### c) Validasi data + perubahan stok hanya lewat method resmi
**Lokasi:** `backend/src/models/Item.js:25,29` dan `backend/src/controllers/loanController.js:72,105`

```js
// Item.js — atribut stok di-validasi di level objek
stock:    { type: DataTypes.INTEGER, defaultValue: 0, validate: { min: 0 } },
minStock: { type: DataTypes.INTEGER, defaultValue: 5, validate: { min: 0 } },
```

```js
// loanController.js — stok tidak diubah langsung, lewat method object
await item.decrement('stock', { by: qty });   // saat barang dipinjam
await item.increment('stock', { by: loan.quantity }); // saat dikembalikan
```

**Penjelasan teknis:**
- Aturan `validate: { min: 0 }` dipasang langsung pada atribut objek, sehingga nilai negatif **ditolak oleh objek itu sendiri** sebelum masuk database.
- Perubahan stok tidak dilakukan dengan menulis `item.stock = ...` sembarangan, melainkan melalui method resmi `increment()` / `decrement()`. Artinya seluruh akses/perubahan data melewati interface yang sudah ditentukan objek — prinsip inti enkapsulasi.

---

## 2. Abstraction (Pengabstrakan)

### Definisi singkat
Abstraksi adalah menyembunyikan kompleksitas implementasi dan hanya menampilkan fungsionalitas/esensialnya. Pemakai hanya perlu tahu *apa yang dilakukan*, bukan *bagaimana caranya*.

### Implementasi nyata di project

#### a) Service layer WhatsApp — menyembunyikan detail REST API
**Lokasi:** `backend/src/services/waha.js:6-33`

```js
async function sendMessage(to, message) {
  try {
    const url = new URL('/api/sendText', WAHA_API_URL);
    const body = JSON.stringify({
      session: 'default',
      chatId: to.includes('@') ? to : `${to}@c.us`,
      text: message,
    });

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': WAHA_API_KEY,
      },
      body,
    });

    if (!response.ok) {
      throw new Error(`Waha API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to send WhatsApp message:', error.message);
    return null;
  }
}
```

**Penjelasan teknis:**
- Seluruh kerumitan pengiriman WhatsApp (format URL `/api/sendText`, header `X-API-Key`, aturan penulisan nomor `@c.us`, dan penanganan error) **dikemas di dalam satu fungsi** `sendMessage(to, message)`.
- Pemakai lain cukup memanggil `sendMessage('081234567890', 'Halo')` tanpa peduli detail HTTP.
- Jika besok Waha diganti penyedia lain, cukup ubah file ini — pemakai tidak perlu diubah. Inilah manfaat abstraksi.

**Narasi untuk dosen:**
> "Integrasi WhatsApp Gateway (Waha) saya abstraksi ke dalam satu fungsi `sendMessage()`. Seluruh detail teknis — URL API, API key, format nomor tujuan — disembunyikan. Halaman lain di aplikasi cukup memanggil satu fungsi ini tanpa tahu cara kerja HTTP di dalamnya."

#### b) Service notifikasi — abstraksi logika bisnis
**Lokasi:** `backend/src/services/notificationService.js:5-45, 47-83`

```js
async function checkLowStock() {
  try {
    const items = await Item.findAll({
      where: { stock: { [Op.lte]: require('sequelize').col('minStock') } },
    });
    const users = await User.findAll({ where: { isActive: true } });

    for (const item of items) {
      const recentNotif = await Notification.findOne({ ... });
      if (recentNotif) continue; // deduplikasi 24 jam

      const message = `*Peringatan Stok Menipis*\n\nBarang: ${item.name}...`;

      for (const user of users) {
        if (!user.phone) continue;
        const result = await sendMessage(user.phone, message);
        await Notification.create({
          itemId: item.id,
          type: 'low_stock',
          recipient: user.phone,
          status: result ? 'sent' : 'failed',
        });
      }
    }
  } catch (error) {
    console.error('Low stock check error:', error.message);
  }
}
```

**Penjelasan teknis:**
- Fungsi `checkLowStock()` dan `checkOverdueLoans()` membungkus seluruh alur bisnis: cek data dari database, cek duplikat 24 jam terakhir, menyusun pesan, mengirim via WhatsApp, dan mencatat riwayat notifikasi.
- Pemicu (scheduler di `startNotificationScheduler`, baris 85-95) hanya memanggil fungsi ini setiap 30 menit — tidak tahu detail di dalamnya.

#### c) Controller layer — menyembunyikan query database
**Lokasi:** contoh `backend/src/controllers/itemController.js:37-47`

```js
exports.show = async (req, res) => {
  try {
    const item = await Item.findByPk(req.params.id, {
      include: [{ model: Category, attributes: ['id', 'name'] }],
    });
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json({ item });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

**Penjelasan teknis:**
- Pemanggil route `GET /api/items/:id` tidak tahu SQL apa yang dijalankan. Semua query (termasuk join dengan tabel Category) disembunyikan di balik method model.
- Arsitektur berlapis: **routes → controllers → models/services → database**. Setiap lapisan hanya berinteraksi dengan lapisan terdekatnya → kompleksitas di-abstract per lapisan.

#### d) Middleware autentikasi — abstraksi cross-cutting concern
**Lokasi:** `backend/src/middlewares/auth.js:3-26`

```js
const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      req.user = await User.findOne({ where: { isActive: true } });
      if (!req.user) return res.status(401).json({ error: 'No active user found' });
      return next();
    }

    const token = header.split(' ')[1];
    const decoded = require('jsonwebtoken').verify(token, process.env.JWT_SECRET || 'secret');
    const user = await User.findByPk(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'User not found or inactive' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};
```

**Penjelasan teknis:**
- Verifikasi JWT (parse header, verify token, cari user di database, cek status aktif) di-abstraksi menjadi satu middleware yang tinggal diselipkan ke route mana pun.
- Route tidak perlu menulis ulang logika autentikasi — cukup `router.get('/items', authenticate, itemController.index)`.

---

## 3. Inheritance (Pewarisan)

### Definisi singkat
Pewarisan adalah kemampuan sebuah class mewarisi atribut dan method dari class induknya (superclass), sehingga kode tidak ditulis berulang.

### Implementasi nyata di project

#### a) Semua model mewarisi dari base class `Model` milik Sequelize
**Lokasi:** `backend/src/models/User.js`, `Item.js`, `Category.js`, `Loan.js`, `Transaction.js`, `Notification.js`

```js
// User.js (dan semua model lain)
const User = sequelize.define('User', {
  name:     { type: DataTypes.STRING(100), allowNull: false },
  username: { type: DataTypes.STRING(50),  allowNull: false, unique: true },
  // ...
});
```

**Penjelasan teknis:**
- `sequelize.define('User', ...)` secara internal membuat **class baru yang mewarisi base class `Model`** dari Sequelize.
- Artinya, objek `User`, `Item`, `Loan`, dan seterusnya otomatis mewarisi seluruh method bawaan `Model`, antara lain:
  - `findByPk()`, `findAll()`, `findOne()`, `findAndCountAll()` — membaca data
  - `create()`, `update()`, `destroy()` — menulis data
  - `increment()`, `decrement()`, `count()` — operasi angka
- Kita **tidak perlu menulis method CRUD untuk setiap tabel** — cukup definisikan atribut masing-masing model, sisanya diwarisi dari superclass.

**Bukti pemakaian method warisan di kode:**

```js
// backend/src/controllers/loanController.js
const loan = await Loan.findByPk(req.params.id);        // baris 90
await item.decrement('stock', { by: qty });             // baris 72
await loan.update({ returnDate, status: newStatus });   // baris 99
await item.increment('stock', { by: loan.quantity });   // baris 105

// backend/src/controllers/itemController.js
await item.destroy();                                   // baris 123
```

**Narasi untuk dosen:**
> "Di aplikasi ini, setiap model database — User, Item, Category, Loan, Transaction, dan Notification — dibuat menggunakan `sequelize.define`. Library Sequelize di belakangnya membuat class turunan dari base class `Model`. Jadi keenam model itu mewarisi seluruh method bawaan seperti `findByPk`, `create`, `update`, `destroy`, `increment`, dan `decrement` tanpa saya menulis ulang. Ini contoh nyata pewarisan: satu superclass `Model` menyediakan perilaku dasar, dan enam subclass hanya menambahkan atribut masing-masing."

#### b) Pewarisan berbasis prototype (khas JavaScript)
**Lokasi:** `backend/src/models/User.js:39`

```js
User.prototype.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};
```

**Penjelasan teknis:**
- Method `comparePassword` diletakkan pada `User.prototype`, sehingga **setiap instance User** (berapapun banyaknya) otomatis memiliki method ini tanpa mendefinisikannya satu per satu.
- Ini bentuk pewarisan level instance dalam model prototype JavaScript.

#### c) Hierarki relasi antar objek
**Lokasi:** `backend/src/models/index.js:10-23`

```js
User.hasMany(Transaction, { foreignKey: 'userId' });
Transaction.belongsTo(User, { foreignKey: 'userId' });

Category.hasMany(Item, { foreignKey: 'categoryId' });
Item.belongsTo(Category, { foreignKey: 'categoryId' });

Item.hasMany(Loan, { foreignKey: 'itemId' });
Loan.belongsTo(Item, { foreignKey: 'itemId' });
```

**Penjelasan teknis:**
- Relasi `hasMany`/`belongsTo` membuat objek-objek saling terhubung — misal `loan.Item.name` dapat diakses langsung di `notificationService.js:61` karena objek Loan "memiliki" objek Item.
- Struktur ini menunjukkan hubungan antar entitas yang saling mewarisi/memiliki, dan menjadikan kode lebih kering (DRY).

> **Catatan untuk dosen:** pada proposal, bagian Inheritance menggunakan ilustrasi `class Asset` → `class Item extends Asset`. Itu contoh konseptual. Implementasi nyata di aplikasi adalah pewarisan lewat `sequelize.define` yang menurunkan dari base class `Model` Sequelize.

---

## 4. Polymorphism (Polimorfisme)

### Definisi singkat
Polimorfisme adalah kemampuan objek untuk **berperilaku berbeda** tergantung konteks/keadaannya, meskipun dipanggil lewat interface yang sama.

### Implementasi nyata di project

#### a) Override method — `toJSON()` pada User
**Lokasi:** `backend/src/models/User.js:43-47`

```js
User.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.password;
  return values;
};
```

**Penjelasan teknis:**
- Semua objek `Model` sudah punya method `toJSON()` bawaan (untuk serialisasi).
- Pada User, method ini **di-override** sehingga hasilnya berbeda dari perilaku bawaan (tidak menyertakan password).
- Objek sejenis (sama-sama `Model`) tetapi memberikan hasil berbeda sesuai kebutuhan — ini *method overriding*, salah satu bentuk polimorfisme (subtype polymorphism).

#### b) Satu model `Transaction`, dua perilaku (`check_in` vs `check_out`)
**Lokasi:** `backend/src/models/Transaction.js:9-12`, `backend/src/controllers/loanController.js:74-80, 107-113`

```js
// Transaction.js — field type sebagai penentu perilaku
type: {
  type: DataTypes.ENUM('check_in', 'check_out'),
  allowNull: false,
},
```

```js
// loanController.js — saat pinjam dibuat
await Transaction.create({
  itemId, type: 'check_out', quantity: qty,
  userId: req.user.id, notes: `Peminjaman oleh ${borrowerName}`,
});

// loanController.js — saat barang dikembalikan
await Transaction.create({
  itemId: loan.itemId, type: 'check_in', quantity: loan.quantity,
  userId: req.user.id, notes: `Pengembalian oleh ${loan.borrowerName}`,
});
```

**Penjelasan teknis:**
- Entitas transaksi yang sama diproses melalui interface yang sama (`Transaction.create`), namun menghasilkan dua jenis data berbeda bergantung nilai `type`.
- Data inilah yang kemudian diolah polimorfik di laporan — lihat `backend/src/controllers/reportController.js:36-37`:

```js
totalCheckIn:  transactions.filter(t => t.type === 'check_in').reduce((s, t) => s + t.quantity, 0),
totalCheckOut: transactions.filter(t => t.type === 'check_out').reduce((s, t) => s + t.quantity, 0),
```

- Satu objek yang sama berperilaku beda tergantung keadaannya (nilai `type`) — karakteristik polimorfisme.

#### c) Status Loan menentukan perilaku sistem
**Lokasi:** `backend/src/models/Loan.js:34-37`, `backend/src/controllers/loanController.js:92-98`

```js
// Loan.js
status: {
  type: DataTypes.ENUM('borrowed', 'returned', 'overdue'),
  defaultValue: 'borrowed',
},
```

```js
// loanController.js — perilaku berbeda tergantung status objek
if (loan.status !== 'borrowed') {
  return res.status(400).json({ error: 'Item already returned' });
}
const returnDate = new Date().toISOString().split('T')[0];
const newStatus = returnDate > loan.dueDate ? 'overdue' : 'returned';
await loan.update({ returnDate, status: newStatus });
```

**Penjelasan teknis:**
- Objek `loan` yang sama menimbulkan perilaku yang berbeda:
  - Jika `status = 'borrowed'` → pengembalian diproses (stok dikembalikan, transaksi `check_in` dibuat).
  - Jika `status` sudah bukan `borrowed` → sistem menolak (double-return guard).
- Laporan juga mengagregasi objek yang sama berdasarkan status yang berbeda-beda — `backend/src/controllers/reportController.js:65-67`:

```js
totalBorrowed: loans.filter(l => l.status === 'borrowed').length,
totalReturned: loans.filter(l => l.status === 'returned').length,
totalOverdue:  loans.filter(l => l.status === 'overdue').length,
```

#### d) Satu komponen frontend, dua mode (create vs edit)
**Lokasi:** `frontend/src/pages/ItemForm.jsx:5-8, 21-33, 73-77`

```js
export default function ItemForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);   // ada id di URL → mode edit, tidak ada → mode tambah

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories));
    if (isEdit) {
      api.get(`/items/${id}`).then(({ data }) => {
        // Mode edit: form diisi data dari server
        const item = data.item;
        setForm({ name: item.name, categoryId: item.categoryId, ... });
      });
    }
    // Mode create: form dibiarkan kosong
  }, [id]);

  const handleSubmit = async (e) => {
    // ...
    if (isEdit) {
      await api.put(`/items/${id}`, fd);   // mode edit → PUT /items/:id
    } else {
      await api.post('/items', fd);        // mode tambah → POST /items
    }
    navigate('/items');
  };
  // ...
}
```

**Penjelasan teknis:**
- Komponen `ItemForm` satu saja, tetapi berperilaku dua: judul berubah ("Edit Barang" vs "Tambah Barang"), data form diisi dari server atau kosong, dan request yang dikirim `PUT` atau `POST`.
- Interface komponen sama, perilaku menyesuaikan konteks (ada/tidaknya `id` di route) — polimorfisme pada lapisan UI.

---

## 5. Exception Handling (Bonus)

> Meskipun bukan salah satu dari 4 pilar, exception handling juga termasuk materi OOP yang dibahas di proposal.

**Lokasi:** semua controller, contoh `backend/src/controllers/itemController.js:49-77`

```js
exports.create = async (req, res) => {
  try {
    const { name, sku, categoryId, description, stock, minStock, unit } = req.body;
    if (!name || !categoryId) {
      return res.status(400).json({ error: 'Name and category are required' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Item image is required' });
    }

    const item = await Item.create({ ... });

    res.status(201).json({ item });
  } catch (error) {
    if (req.file) {
      fs.unlinkSync(req.file.path);   // cleanup file jika gagal
    }
    res.status(500).json({ error: error.message });
  }
};
```

**Penjelasan teknis:**
- Setiap operasi yang bisa gagal dibungkus `try-catch`, sehingga error tidak membuat server crash.
- Dilakukan validasi input di awal (mengembalikan HTTP 400) sebelum operasi yang mahal dijalankan.
- Ada *rollback / cleanup* manual: jika pembuatan barang gagal setelah file ter-upload, file ikut dihapus (`fs.unlinkSync`).

---

## 6. Tabel Ringkasan

| Konsep OOP | Lokasi Kode | Contoh Nyata |
|---|---|---|
| **Encapsulation** | `backend/src/models/User.js:32-47` | `toJSON()` menyembunyikan `password`; hook `beforeCreate` hash password |
| **Encapsulation** | `backend/src/models/Item.js:25,29` | `validate: { min: 0 }` menolak stok negatif |
| **Encapsulation** | `backend/src/controllers/loanController.js:72,105` | stok hanya berubah via `increment()`/`decrement()` |
| **Abstraction** | `backend/src/services/waha.js:6-33` | `sendMessage()` menyembunyikan REST API WhatsApp |
| **Abstraction** | `backend/src/services/notificationService.js:5-95` | `checkLowStock()`/`checkOverdueLoans()` + scheduler |
| **Abstraction** | `backend/src/controllers/itemController.js:37-47` | controller menyembunyikan query DB |
| **Abstraction** | `backend/src/middlewares/auth.js:3-26` | autentikasi JWT di-abstract jadi middleware |
| **Inheritance** | `backend/src/models/*.js` (6 model) | semuanya subclass dari base class `Model` Sequelize |
| **Inheritance** | `backend/src/controllers/loanController.js:12,99,105` | pemakaian method warisan `findAndCountAll`, `update`, `increment` |
| **Inheritance** | `backend/src/models/User.js:39` | method di `prototype` diwarisi semua instance User |
| **Inheritance** | `backend/src/models/index.js:10-23` | relasi `hasMany`/`belongsTo` antar objek |
| **Polymorphism** | `backend/src/models/User.js:43-47` | override `toJSON()` → hasil serialisasi berbeda |
| **Polymorphism** | `backend/src/controllers/loanController.js:76,109` | satu `Transaction` untuk `check_in` & `check_out` |
| **Polymorphism** | `backend/src/controllers/reportController.js:36-37,65-67` | objek sama diolah beda per `type`/`status` |
| **Polymorphism** | `backend/src/controllers/loanController.js:92-98` | perilaku berubah berdasar `loan.status` |
| **Polymorphism** | `frontend/src/pages/ItemForm.jsx:21-33,73-77` | satu komponen, dua mode (create/edit) |
| **Exception Handling** | semua `backend/src/controllers/*.js` | `try-catch` + validasi input + cleanup file |

---

## 7. Prediksi Pertanyaan Dosen + Jawaban

**Q: Di mana implementasi class-nya? Saya tidak lihat kata `class` di kode.**
A: Aplikasi ini memakai JavaScript berbasis prototype, bukan class murni. Namun pewarisan tetap nyata: semua model (`User`, `Item`, `Loan`, dst.) dibuat via `sequelize.define` yang menghasilkan class turunan dari base class `Model` milik Sequelize — keenam model itu mewarisi method seperti `findByPk`, `create`, `update`, `destroy`. Contoh penggunaannya ada di `loanController.js` (baris 12, 99, 105).

**Q: Bedanya encapsulation dan abstraction?**
A: Enkapsulasi menyembunyikan **data** dan membatasi akses ke data (contoh: `password` disembunyikan di `User.toJSON()`, stok hanya bisa diubah via `increment`/`decrement`). Abstraksi menyembunyikan **kompleksitas proses/implementasi** (contoh: `sendMessage()` di `waha.js` menyembunyikan detail API WhatsApp). Singkatnya: enkapsulasi = data di-lindungi, abstraksi = kerumitan di-sembunyikan.

**Q: Mana kode yang benar-benar menunjukkan inheritance?**
A: `backend/src/models/User.js` dan lima model lain. Semuanya dibuat dengan `sequelize.define`, yang di belakangnya adalah subclass dari class `Model` Sequelize. Bukti pemakaian method warisan ada di `backend/src/controllers/loanController.js`: `Loan.findByPk()` (baris 90), `loan.update()` (baris 99), `item.increment()` (baris 105) — semua method itu tidak pernah saya tulis sendiri, melainkan diwarisi dari superclass.

**Q: Mana polimorfisme yang paling mudah dijelaskan?**
A: Dua yang paling jelas: (1) Override — `User.prototype.toJSON` mengubah hasil serialisasi bawaan `Model`; (2) Status — objek `Loan` yang sama diproses berbeda oleh sistem bergantung nilai `status` (`borrowed`/`returned`/`overdue`) seperti di `loanController.js:92-98`, dan transaksi `check_in` vs `check_out` diolah beda di `reportController.js:36-37`.

**Q: Kenapa di proposal pakai ilustrasi `class Asset extends`, padahal di kode tidak ada?**
A: Itu diagram konseptual untuk menjelaskan teori inheritance. Implementasi aktualnya dilakukan melalui Sequelize ORM, di mana pewarisan diwujudkan lewat base class `Model`. Keduanya sama-sama pewarisan, hanya medium penulisannya yang berbeda.

**Q: Apakah ini benar-benar OOP?**
A: Ya, meskipun JavaScript. Empat pilar terpenuhi: enkapsulasi (data disembunyikan dalam objek, akses lewat method), abstraksi (layering: routes → controllers → models/services), pewarisan (model turun dari `Model` Sequelize), dan polimorfisme (override `toJSON`, perilaku berbeda berdasar `status`/`type`, satu komponen dua mode).

---

*Dibuat dari kode asli project. Gunakan `file_path:baris` untuk membuka lokasi langsung di editor.*
