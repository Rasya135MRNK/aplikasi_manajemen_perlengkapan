const data = require('../data');
const { printTable, printCard, printTitle, printSubmenu } = require('../helpers/table');
const { prompt, promptNumber, pressEnter } = require('../helpers/input');

const statusLabel = {
  borrowed: 'Dipinjam',
  returned: 'Dikembalikan',
  overdue: 'Terlambat',
};

async function show() {
  let running = true;
  while (running) {
    printSubmenu('MENU LAPORAN', [
      '1. Laporan Stok',
      '2. Laporan Transaksi',
      '3. Laporan Peminjaman',
      '0. Kembali',
    ]);

    const choice = await promptNumber('Pilih menu: ', 0, 3);
    switch (choice) {
      case 1: await stockReport(); break;
      case 2: await transactionReport(); break;
      case 3: await loanReport(); break;
      case 0: running = false; break;
    }
  }
}

async function stockReport() {
  printTitle('LAPORAN STOK');
  const items = await data.getStockReport();
  const rows = items.map((i) => [
    i.id,
    i.name,
    i.category ? i.category.name : '-',
    i.stock,
    i.minStock,
    i.stock <= i.minStock ? 'LOW' : 'OK',
  ]);
  printTable(['ID', 'Nama', 'Kategori', 'Stok', 'Min', 'Status'], rows);
  const lowCount = items.filter((i) => i.stock <= i.minStock).length;
  printCard('Jumlah stok menipis', lowCount);
  console.log('');
  await pressEnter();
}

async function transactionReport() {
  printTitle('LAPORAN TRANSAKSI');
  const startDate = (await prompt('Tanggal mulai (YYYY-MM-DD, kosongkan = semua): ')).trim();
  const endDate = (await prompt('Tanggal akhir (YYYY-MM-DD, kosongkan = semua): ')).trim();
  const typeInput = (await prompt('Tipe (check_in/check_out, kosongkan = semua): ')).trim().toLowerCase();

  const type = typeInput === 'masuk' || typeInput === 'check_in' ? 'check_in' : typeInput === 'keluar' || typeInput === 'check_out' ? 'check_out' : undefined;

  const result = await data.getTransactionReport({ startDate: startDate || undefined, endDate: endDate || undefined, type });
  const rows = result.transactions.map((t) => [
    t.id,
    t.item ? t.item.name : '-',
    t.type === 'check_in' ? 'Masuk' : 'Keluar',
    t.quantity,
    t.createdAt,
  ]);
  printTable(['ID', 'Barang', 'Tipe', 'Jumlah', 'Tanggal'], rows);

  console.log('  RINGKASAN');
  printCard('Total masuk (check_in)', result.summary.totalCheckIn);
  printCard('Total keluar (check_out)', result.summary.totalCheckOut);
  console.log('');
  await pressEnter();
}

async function loanReport() {
  printTitle('LAPORAN PEMINJAMAN');
  const startDate = (await prompt('Tanggal mulai (YYYY-MM-DD, kosongkan = semua): ')).trim();
  const endDate = (await prompt('Tanggal akhir (YYYY-MM-DD, kosongkan = semua): ')).trim();
  const status = (await prompt('Status (borrowed/returned/overdue, kosongkan = semua): ')).trim();

  const result = await data.getLoanReport({ startDate: startDate || undefined, endDate: endDate || undefined, status: status || undefined });
  const rows = result.loans.map((l) => [
    l.id,
    l.item ? l.item.name : '-',
    l.borrowerName,
    l.quantity,
    l.loanDate,
    l.dueDate,
    statusLabel[l.status] || l.status,
  ]);
  printTable(['ID', 'Barang', 'Peminjam', 'Jumlah', 'Tgl Pinjam', 'Jatuh Tempo', 'Status'], rows);

  console.log('  RINGKASAN');
  printCard('Total dipinjam', result.summary.totalBorrowed);
  printCard('Total dikembalikan', result.summary.totalReturned);
  printCard('Total terlambat', result.summary.totalOverdue);
  console.log('');
  await pressEnter();
}

module.exports = { show };
