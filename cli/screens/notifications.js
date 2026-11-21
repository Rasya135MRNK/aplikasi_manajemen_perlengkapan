const data = require('../data');
const { printTable, printTitle, printSubmenu } = require('../helpers/table');
const { promptNumber, confirm, pressEnter } = require('../helpers/input');

async function show() {
  let running = true;
  while (running) {
    const unread = await data.getUnreadCount();
    printSubmenu('MENU NOTIFIKASI', [
      '1. List Notifikasi',
      '2. Tandai Sudah Dibaca',
      '0. Kembali',
    ]);
    console.log('  (Notifikasi belum dibaca: ' + unread + ')\n');

    const choice = await promptNumber('Pilih menu: ', 0, 2);
    switch (choice) {
      case 1: await listNotifications(); break;
      case 2: await markRead(); break;
      case 0: running = false; break;
    }
  }
}

async function listNotifications() {
  printTitle('LIST NOTIFIKASI');
  const notifications = await data.getNotifications();
  const rows = notifications.map((n) => [
    n.id,
    n.item ? n.item.name : '-',
    n.type === 'low_stock' ? 'Stok Menipis' : 'Terlambat',
    n.message,
    n.isRead ? 'Dibaca' : 'Belum',
    n.createdAt,
  ]);
  printTable(['ID', 'Barang', 'Tipe', 'Pesan', 'Status', 'Tanggal'], rows);
  await pressEnter();
}

async function markRead() {
  printTitle('TANDAI SUDAH DIBACA');
  const notifications = await data.getNotifications();
  const rows = notifications.filter((n) => !n.isRead).map((n) => [
    n.id,
    n.item ? n.item.name : '-',
    n.message,
  ]);
  printTable(['ID', 'Barang', 'Pesan'], rows);

  const id = await promptNumber('ID notifikasi yang ditandai dibaca: ');
  await data.markNotificationRead(id);
  console.log('\nNotifikasi ditandai sudah dibaca.');
  await pressEnter();
}

module.exports = { show };
