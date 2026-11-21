const data = require('../data');
const { printTable, printTitle, printSubmenu } = require('../helpers/table');
const { prompt, promptNumber, pressEnter } = require('../helpers/input');

async function show() {
  let running = true;
  while (running) {
    printSubmenu('RIWAYAT PEMINJAMAN', [
      '1. Semua Riwayat',
      '2. Filter Tipe (Masuk/Keluar)',
      '3. Filter Rentang Tanggal',
      '0. Kembali',
    ]);

    const choice = await promptNumber('Pilih menu: ', 0, 3);
    switch (choice) {
      case 1: await listTransactions(); break;
      case 2: await filterByType(); break;
      case 3: await filterByDate(); break;
      case 0: running = false; break;
    }
  }
}

async function printTransactionsList(transactions) {
  const rows = transactions.map((t) => [
    t.id,
    t.item ? t.item.name : '-',
    t.type === 'check_in' ? 'Masuk' : 'Keluar',
    t.quantity,
    t.createdAt,
    t.notes || '-',
  ]);
  printTable(['ID', 'Barang', 'Tipe', 'Jumlah', 'Tanggal', 'Catatan'], rows);
}

async function listTransactions() {
  printTitle('SEMUA RIWAYAT');
  const transactions = await data.getTransactions();
  printTransactionsList(transactions);
  await pressEnter();
}

async function filterByType() {
  printTitle('FILTER TIPE');
  const typeInput = (await prompt('Tipe (check_in / check_out): ')).trim().toLowerCase();
  const type = typeInput === 'masuk' || typeInput === 'check_in' ? 'check_in' : typeInput === 'keluar' || typeInput === 'check_out' ? 'check_out' : null;
  if (!type) {
    console.log('\nTipe tidak valid.');
    await pressEnter();
    return;
  }
  const transactions = await data.getTransactions({ type });
  printTransactionsList(transactions);
  await pressEnter();
}

async function filterByDate() {
  printTitle('FILTER RENTANG TANGGAL');
  const startDate = (await prompt('Tanggal mulai (YYYY-MM-DD): ')).trim();
  const endDate = (await prompt('Tanggal akhir (YYYY-MM-DD): ')).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
    console.log('\nFormat tanggal salah. Gunakan YYYY-MM-DD.');
    await pressEnter();
    return;
  }
  const transactions = await data.getTransactions({ startDate, endDate });
  printTransactionsList(transactions);
  await pressEnter();
}

module.exports = { show };
