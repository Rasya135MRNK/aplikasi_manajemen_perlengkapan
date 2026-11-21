const data = require('../data');
const { printTable, printTitle } = require('../helpers/table');
const { promptNumber } = require('../helpers/input');

let currentUser = null;

async function selectUser() {
  const users = await data.getActiveUsers();
  if (users.length === 0) {
    console.log('\nBelum ada user aktif di database.');
    process.exit(0);
  }

  printTitle('PILIH USER');
  const rows = users.map((u) => [u.id, u.name, u.username, u.phone]);
  printTable(['ID', 'Nama', 'Username', 'Telepon'], rows);

  const userId = await promptNumber('Masukkan ID user: ');
  const user = users.find((u) => u.id === userId);
  if (!user) {
    console.log('\nID user tidak ditemukan.');
    return selectUser();
  }
  currentUser = user;
  console.log(`\nLogin sebagai: ${user.name} (${user.username})`);
}

function getCurrentUser() {
  return currentUser;
}

module.exports = { selectUser, getCurrentUser };
