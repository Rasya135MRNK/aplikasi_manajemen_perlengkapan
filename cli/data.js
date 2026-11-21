// ====================================================================
//  MODUL DATA — INILAH TEMPAT ANDA MENGHUBUNGKAN DATABASE
// ====================================================================
//  Semua fungsi di bawah ini saat ini mengembalikan CONTOH data
//  supaya program bisa dijalankan. Ganti isi tiap fungsi dengan
//  query ke database Anda sendiri (misalnya pakai mysql2, sequelize,
//  atau apa pun yang Anda pakai).
//
//  Jangan ubah NAMA fungsi dan BENTUK data yang dikembalikan,
//  karena bagian menu (folder screens/) sudah memakainya.
//
//  Contoh bentuk data yang harus dikembalikan ditulis di bawah tiap fungsi.
// ====================================================================

function formatDate(date) {
  return new Date(date).toISOString().split('T')[0];
}

// ====================================================================
//  USER
// ====================================================================

async function getActiveUsers() {
  // TODO: ganti dengan query ke database
  return sampleUsers.filter((u) => u.isActive);
}

// ====================================================================
//  DASHBOARD
// ====================================================================

async function getDashboardSummary() {
  // TODO: ganti dengan query ke database
  const lowStockItems = sampleItems.filter((i) => i.stock <= i.minStock).length;
  const activeLoans = sampleLoans.filter((l) => l.status === 'borrowed').length;
  const unreadNotifications = sampleNotifications.filter((n) => !n.isRead).length;
  return {
    summary: {
      totalItems: sampleItems.length,
      lowStockItems,
      activeLoans,
      unreadNotifications,
    },
    recentTransactions: sampleTransactions.slice(-5),
    recentLoans: sampleLoans.slice(-5),
  };
}

// ====================================================================
//  KATEGORI
// ====================================================================

async function getCategories() {
  // TODO: ganti dengan query ke database
  const [rows] = await db.query('select * from categories')
  return rows;
}

async function getCategoryById(id) {
  const [rows] = await db.query('select * from categories where id = ?',)
  return rows[0] || null;
}

async function createCategory({ name, description }) {
  const query = 'insert into categories (name, description) values (?, ?)';
  const [result] = await db.query(query, [name, description]);
  return result.insertId;
}

async function updateCategory(id, { name, description }) {
  // TODO: ganti dengan query ke database
  console.log('  [data.js] updateCategory belum dihubungkan ke database.');
}

async function deleteCategory(id) {
  // TODO: ganti dengan query ke database
  console.log('  [data.js] deleteCategory belum dihubungkan ke database.');
}

// ====================================================================
//  BARANG
// ====================================================================

async function getItems(search, categoryId) {
  // TODO: ganti dengan query ke database
  let result = sampleItems;
  if (search) {
    result = result.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()));
  }
  if (categoryId) {
    result = result.filter((i) => i.categoryId === categoryId);
  }
  return result;
}

async function getItemById(id) {
  // TODO: ganti dengan query ke database
  return sampleItems.find((i) => i.id === id) || null;
}

async function createItem({ name, categoryId, description, stock, minStock, unit }) {
  // TODO: ganti dengan query ke database
  console.log('  [data.js] createItem belum dihubungkan ke database.');
}

async function updateItem(id, updates) {
  // TODO: ganti dengan query ke database
  console.log('  [data.js] updateItem belum dihubungkan ke database.');
}

async function deleteItem(id) {
  // TODO: ganti dengan query ke database
  console.log('  [data.js] deleteItem belum dihubungkan ke database.');
}

// ====================================================================
//  PEMINJAMAN
// ====================================================================

async function getLoans(status) {
  // TODO: ganti dengan query ke database
  let result = sampleLoans;
  if (status) {
    result = result.filter((l) => l.status === status);
  }
  return result;
}

async function getLoanById(id) {
  // TODO: ganti dengan query ke database
  return sampleLoans.find((l) => l.id === id) || null;
}

async function createLoan({ itemId, borrowerName, borrowerPhone, quantity, loanDate, dueDate, notes, userId }) {
  // TODO: ganti dengan query ke database.
  //  Di database nyata, fungsi ini juga harus:
  //   1. mengurangi stok barang (stock -= quantity)
  //   2. mencatat transaksi check_out
  console.log('  [data.js] createLoan belum dihubungkan ke database.');
}

async function returnLoan(id, userId) {
  // TODO: ganti dengan query ke database.
  //  Di database nyata, fungsi ini juga harus:
  //   1. mengecek status pinjaman (harus 'borrowed')
  //   2. menambah kembali stok barang (stock += quantity)
  //   3. mencatat transaksi check_in
  //   4. mengubah status jadi 'returned' atau 'overdue'
  console.log('  [data.js] returnLoan belum dihubungkan ke database.');
}

async function getOverdueLoans() {
  // TODO: ganti dengan query ke database
  const today = formatDate(new Date());
  return sampleLoans.filter((l) => l.status === 'borrowed' && l.dueDate < today);
}

// ====================================================================
//  RIWAYAT / TRANSAKSI
// ====================================================================

async function getTransactions({ type, startDate, endDate } = {}) {
  // TODO: ganti dengan query ke database
  let result = sampleTransactions;
  if (type) result = result.filter((t) => t.type === type);
  if (startDate && endDate) {
    result = result.filter((t) => t.createdAt >= startDate && t.createdAt <= endDate);
  }
  return result;
}

// ====================================================================
//  NOTIFIKASI
// ====================================================================

async function getNotifications() {
  // TODO: ganti dengan query ke database
  return sampleNotifications;
}

async function getUnreadCount() {
  // TODO: ganti dengan query ke database
  return sampleNotifications.filter((n) => !n.isRead).length;
}

async function markNotificationRead(id) {
  // TODO: ganti dengan query ke database
  console.log('  [data.js] markNotificationRead belum dihubungkan ke database.');
}

// ====================================================================
//  LAPORAN
// ====================================================================

async function getStockReport() {
  // TODO: ganti dengan query ke database
  return [...sampleItems].sort((a, b) => a.stock - b.stock);
}

async function getTransactionReport({ startDate, endDate, type } = {}) {
  // TODO: ganti dengan query ke database
  const transactions = await getTransactions({ type, startDate, endDate });
  const summary = {
    totalCheckIn: transactions.filter((t) => t.type === 'check_in').reduce((s, t) => s + t.quantity, 0),
    totalCheckOut: transactions.filter((t) => t.type === 'check_out').reduce((s, t) => s + t.quantity, 0),
  };
  return { transactions, summary };
}

async function getLoanReport({ startDate, endDate, status } = {}) {
  // TODO: ganti dengan query ke database
  let loans = sampleLoans;
  if (status) loans = loans.filter((l) => l.status === status);
  if (startDate && endDate) {
    loans = loans.filter((l) => l.loanDate >= startDate && l.loanDate <= endDate);
  }
  const summary = {
    totalBorrowed: loans.filter((l) => l.status === 'borrowed').length,
    totalReturned: loans.filter((l) => l.status === 'returned').length,
    totalOverdue: loans.filter((l) => l.status === 'overdue').length,
  };
  return { loans, summary };
}

module.exports = {
  getActiveUsers,
  getDashboardSummary,
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  getLoans,
  getLoanById,
  createLoan,
  returnLoan,
  getOverdueLoans,
  getTransactions,
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  getStockReport,
  getTransactionReport,
  getLoanReport,
};
