const { selectUser, getCurrentUser } = require('./screens/auth');
const { printTitle, printSubmenu } = require('./helpers/table');
const { promptNumber, pressEnter, close } = require('./helpers/input');

const dashboard = require('./screens/dashboard');
const items = require('./screens/items');
const categories = require('./screens/categories');
const loans = require('./screens/loans');
const transactions = require('./screens/transactions');
const notifications = require('./screens/notifications');
const reports = require('./screens/reports');

function printBanner() {
  console.log('');
  console.log('==============================================');
  console.log('   APLIKASI MANAJEMEN PERLENGKAPAN  (CLI)');
  console.log('==============================================');
  console.log('');
}

async function main() {
  printBanner();
  await selectUser();

  let running = true;
  while (running) {
    const user = getCurrentUser();
    printSubmenu('MENU UTAMA', [
      '1. Dashboard',
      '2. Barang',
      '3. Kategori',
      '4. Peminjaman',
      '5. Riwayat Peminjaman',
      '6. Notifikasi',
      '7. Laporan',
      '0. Keluar',
    ]);
    console.log('  User aktif: ' + user.name + ' (' + user.username + ')\n');

    const choice = await promptNumber('Pilih menu: ', 0, 7);
    switch (choice) {
      case 1: await dashboard.show(); break;
      case 2: await items.show(); break;
      case 3: await categories.show(); break;
      case 4: await loans.show(); break;
      case 5: await transactions.show(); break;
      case 6: await notifications.show(); break;
      case 7: await reports.show(); break;
      case 0: running = false; break;
    }
  }

  printTitle('TERIMA KASIH');
  await pressEnter();
  close();
  process.exit(0);
}

main().catch((error) => {
  console.error('\nTerjadi kesalahan:', error.message);
  close();
  process.exit(1);
});
