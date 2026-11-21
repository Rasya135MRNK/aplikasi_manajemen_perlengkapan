const data = require('../data');
const { printTable, printTitle, printSubmenu } = require('../helpers/table');
const { prompt, promptNumber, confirm, pressEnter } = require('../helpers/input');
const { getCurrentUser } = require('./auth');

const statusLabel = {
  borrowed: 'Dipinjam',
  returned: 'Dikembalikan',
  overdue: 'Terlambat',
};

async function show() {
  let running = true;
  while (running) {
    printSubmenu('MENU PEMINJAMAN', [
      '1. List Peminjaman',
      '2. Pinjam Barang',
      '3. Kembalikan Barang',
      '4. List Terlambat',
      '0. Kembali',
    ]);

    const choice = await promptNumber('Pilih menu: ', 0, 4);
    switch (choice) {
      case 1: await listLoans(); break;
      case 2: await borrowItem(); break;
      case 3: await returnItem(); break;
      case 4: await listOverdue(); break;
      case 0: running = false; break;
    }
  }
}

async function printLoansList(loans) {
  const rows = loans.map((l) => [
    l.id,
    l.item ? l.item.name : '-',
    l.borrowerName,
    l.quantity,
    l.loanDate,
    l.dueDate,
    statusLabel[l.status] || l.status,
  ]);
  printTable(['ID', 'Barang', 'Peminjam', 'Jumlah', 'Tgl Pinjam', 'Jatuh Tempo', 'Status'], rows);
}

async function listLoans() {
  printTitle('LIST PEMINJAMAN');
  const status = (await prompt('Filter status (borrowed/returned/overdue, kosongkan = semua): ')).trim();
  const loans = await data.getLoans(status || undefined);
  printLoansList(loans);
  await pressEnter();
}

async function borrowItem() {
  printTitle('PINJAM BARANG');
  const items = await data.getItems();
  const itemRows = items.map((i) => [i.id, i.name, i.stock, i.unit]);
  printTable(['ID', 'Nama', 'Stok', 'Satuan'], itemRows);

  const itemId = await promptNumber('ID barang: ');
  const item = await data.getItemById(itemId);
  if (!item) {
    console.log('\nBarang tidak ditemukan.');
    await pressEnter();
    return;
  }

  const quantity = await promptNumber('Jumlah pinjam: ', 1);
  if (item.stock < quantity) {
    console.log('\nStok tidak cukup. Stok tersedia: ' + item.stock + ' ' + (item.unit || 'pcs'));
    await pressEnter();
    return;
  }

  const borrowerName = (await prompt('Nama peminjam: ')).trim();
  if (!borrowerName) {
    console.log('\nNama peminjam wajib diisi.');
    await pressEnter();
    return;
  }
  const borrowerPhone = (await prompt('Nomor telepon (opsional): ')).trim();
  const loanDate = (await prompt('Tanggal pinjam (YYYY-MM-DD): ')).trim();
  const dueDate = (await prompt('Jatuh tempo (YYYY-MM-DD): ')).trim();
  const notes = (await prompt('Catatan (opsional): ')).trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(loanDate) || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    console.log('\nFormat tanggal salah. Gunakan YYYY-MM-DD (contoh: 2026-08-09).');
    await pressEnter();
    return;
  }

  const user = getCurrentUser();
  await data.createLoan({
    itemId,
    borrowerName,
    borrowerPhone,
    quantity,
    loanDate,
    dueDate,
    notes,
    userId: user ? user.id : null,
  });
  console.log('\nPeminjaman berhasil dicatat.');
  await pressEnter();
}

async function returnItem() {
  printTitle('KEMBALIKAN BARANG');
  const loans = await data.getLoans('borrowed');
  if (loans.length === 0) {
    console.log('\nTidak ada peminjaman aktif.');
    await pressEnter();
    return;
  }
  printLoansList(loans);

  const id = await promptNumber('ID peminjaman yang dikembalikan: ');
  const loan = await data.getLoanById(id);
  if (!loan) {
    console.log('\nPeminjaman tidak ditemukan.');
    await pressEnter();
    return;
  }
  if (loan.status !== 'borrowed') {
    console.log('\nPeminjaman ini sudah dikembalikan.');
    await pressEnter();
    return;
  }
  const ok = await confirm('Kembalikan barang "' + loan.item.name + '" milik ' + loan.borrowerName + '?');
  if (!ok) {
    console.log('\nDibatalkan.');
    await pressEnter();
    return;
  }
  const user = getCurrentUser();
  await data.returnLoan(id, user ? user.id : null);
  console.log('\nBarang berhasil dikembalikan.');
  await pressEnter();
}

async function listOverdue() {
  printTitle('PEMINJAMAN TERLAMBAT');
  const loans = await data.getOverdueLoans();
  printLoansList(loans);
  await pressEnter();
}

module.exports = { show };
