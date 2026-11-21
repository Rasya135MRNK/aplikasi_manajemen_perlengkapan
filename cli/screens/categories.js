const data = require('../data');
const { printTable, printTitle, printSubmenu } = require('../helpers/table');
const { prompt, promptNumber, confirm, pressEnter } = require('../helpers/input');

async function show() {
  let running = true;
  while (running) {
    printSubmenu('MENU KATEGORI', [
      '1. List Kategori',
      '2. Tambah Kategori',
      '3. Edit Kategori',
      '4. Hapus Kategori',
      '0. Kembali',
    ]);

    const choice = await promptNumber('Pilih menu: ', 0, 4);
    switch (choice) {
      case 1: await listCategories(); break;
      case 2: await addCategory(); break;
      case 3: await editCategory(); break;
      case 4: await deleteCategory(); break;
      case 0: running = false; break;
    }
  }
}

async function listCategories() {
  printTitle('LIST KATEGORI');
  const categories = await data.getCategories();
  const rows = categories.map((c) => [c.id, c.name, c.description || '-', c.itemCount]);
  printTable(['ID', 'Nama', 'Deskripsi', 'Jumlah Barang'], rows);
  await pressEnter();
}

async function addCategory() {
  printTitle('TAMBAH KATEGORI');
  const name = (await prompt('Nama kategori: ')).trim();
  if (!name) {
    console.log('\nNama kategori wajib diisi.');
    await pressEnter();
    return;
  }
  const description = (await prompt('Deskripsi (kosongkan jika tidak ada): ')).trim();
  await data.createCategory({ name, description });
  console.log('\nKategori berhasil ditambahkan.');
  await pressEnter();
}

async function editCategory() {
  printTitle('EDIT KATEGORI');
  const categories = await data.getCategories();
  const rows = categories.map((c) => [c.id, c.name]);
  printTable(['ID', 'Nama Kategori'], rows);

  const id = await promptNumber('Masukkan ID kategori yang akan diedit: ');
  const category = await data.getCategoryById(id);
  if (!category) {
    console.log('\nKategori tidak ditemukan.');
    await pressEnter();
    return;
  }
  const name = (await prompt('Nama baru (' + category.name + '): ')).trim() || category.name;
  const description = (await prompt('Deskripsi baru: ')).trim();
  await data.updateCategory(id, { name, description });
  console.log('\nKategori berhasil diperbarui.');
  await pressEnter();
}

async function deleteCategory() {
  printTitle('HAPUS KATEGORI');
  const categories = await data.getCategories();
  const rows = categories.map((c) => [c.id, c.name, c.itemCount]);
  printTable(['ID', 'Nama Kategori', 'Jumlah Barang'], rows);

  const id = await promptNumber('Masukkan ID kategori yang akan dihapus: ');
  const category = await data.getCategoryById(id);
  if (!category) {
    console.log('\nKategori tidak ditemukan.');
    await pressEnter();
    return;
  }
  if (category.itemCount > 0) {
    console.log('\nKategori tidak bisa dihapus karena masih dipakai ' + category.itemCount + ' barang.');
    await pressEnter();
    return;
  }
  const ok = await confirm('Yakin hapus "' + category.name + '"?');
  if (!ok) {
    console.log('\nDibatalkan.');
    await pressEnter();
    return;
  }
  await data.deleteCategory(id);
  console.log('\nKategori berhasil dihapus.');
  await pressEnter();
}

module.exports = { show };
