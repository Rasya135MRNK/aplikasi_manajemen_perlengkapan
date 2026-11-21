const data = require('../data');
const { printTable, printCard, printTitle } = require('../helpers/table');
const { pressEnter } = require('../helpers/input');

async function show() {
  const result = await data.getDashboardSummary();
  const s = result.summary;

  printTitle('DASHBOARD');
  printCard('Total Barang', s.totalItems);
  printCard('Stok Menipis', s.lowStockItems);
  printCard('Peminjaman Aktif', s.activeLoans);
  printCard('Notifikasi Belum Dibaca', s.unreadNotifications);
  console.log('');

  printTitle('TRANSAKSI TERBARU');
  const txRows = result.recentTransactions.map((t) => [
    t.id,
    t.item ? t.item.name : '-',
    t.type === 'check_in' ? 'Masuk' : 'Keluar',
    t.quantity,
    t.createdAt,
  ]);
  printTable(['ID', 'Barang', 'Tipe', 'Jumlah', 'Tanggal'], txRows);

  printTitle('PEMINJAMAN TERBARU');
  const loanRows = result.recentLoans.map((l) => [
    l.id,
    l.item ? l.item.name : '-',
    l.borrowerName,
    l.quantity,
    l.status,
  ]);
  printTable(['ID', 'Barang', 'Peminjam', 'Jumlah', 'Status'], loanRows);

  await pressEnter();
}

module.exports = { show };
