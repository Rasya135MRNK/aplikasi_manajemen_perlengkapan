const data = require('../data');
const { printTable, printTitle, printSubmenu } = require('../helpers/table');
const { prompt, promptNumber, confirm, pressEnter } = require('../helpers/input');

async function show() {
  let running = true;
  while (running) {
    printSubmenu('MENU BARANG', [
      '1. List Barang',
      '2. Cari Barang',
      '3. Detail Barang',
      '4. Tambah Barang',
      '5. Edit Barang',
      '6. Hapus Barang',
      '0. Kembali',
    ]);

    const choice = await promptNumber('Pilih menu: ', 0, 6);
    switch (choice) {
      case 1: await listItems(); break;
      case 2: await searchItems(); break;
      case 3: await showDetail(); break;
      case 4: await addItem(); break;
      case 5: await editItem(); break;
      case 6: await deleteItem(); break;
      case 0: running = false; break;
    }
  }
}

async function printItemsList(items) {
  const rows = items.map((i) => [
    i.id,
    i.name,
    i.category ? i.category.name : '-',
    i.stock,
    i.minStock,
    i.unit,
    i.stock <= i.minStock ? 'LOW' : 'OK',
  ]);
  printTable(['ID', 'Nama', 'Kategori', 'Stok', 'Min', 'Satuan', 'Status'], rows);
}

async function listItems() {
  printTitle('LIST BARANG');
  const items = await data.getItems();
  printItemsList(items);
  await pressEnter();
}

async function searchItems() {
  printTitle('CARI BARANG');
  const keyword = (await prompt('Kata kunci: ')).trim();
  const items = await data.getItems(keyword);
  printItemsList(items);
  await pressEnter();
}

async function showDetail() {
  printTitle('DETAIL BARANG');
  const id = await promptNumber('Masukkan ID barang: ');
  const item = await data.getItemById(id);
  if (!item) {
    console.log('\nBarang tidak ditemukan.');
    await pressEnter();
    return;
  }
  console.log('\n  Nama       : ' + item.name);
  console.log('  Kategori   : ' + (item.category ? item.category.name : '-'));
  console.log('  Deskripsi  : ' + (item.description || '-'));
  console.log('  Stok       : ' + item.stock + ' ' + (item.unit || 'pcs'));
  console.log('  Stok Min.  : ' + item.minStock);
  console.log('  Satuan     : ' + (item.unit || 'pcs'));
  await pressEnter();
}

async function addItem() {
  printTitle('TAMBAH BARANG');
  const categories = await data.getCategories();
  if (categories.length === 0) {
    console.log('\nBelum ada kategori. Tambahkan kategori dulu.');
    await pressEnter();
    return;
  }
  const catRows = categories.map((c) => [c.id, c.name]);
  printTable(['ID', 'Nama Kategori'], catRows);

  const name = (await prompt('Nama barang: ')).trim();
  if (!name) {
    console.log('\nNama barang wajib diisi.');
    await pressEnter();
    return;
  }
  const categoryId = await promptNumber('ID kategori: ');
  const description = (await prompt('Deskripsi (kosongkan jika tidak ada): ')).trim();
  const stock = await promptNumber('Stok awal: ', 0);
  const minStock = await promptNumber('Stok minimal: ', 0);
  const unit = (await prompt('Satuan (default pcs): ')).trim() || 'pcs';

  await data.createItem({ name, categoryId, description, stock, minStock, unit });
  console.log('\nBarang berhasil ditambahkan.');
  await pressEnter();
}

async function editItem() {
  printTitle('EDIT BARANG');
  const items = await data.getItems();
  printItemsList(items);
  const id = await promptNumber('Masukkan ID barang yang akan diedit: ');
  const item = await data.getItemById(id);
  if (!item) {
    console.log('\nBarang tidak ditemukan.');
    await pressEnter();
    return;
  }

  const name = (await prompt('Nama baru (' + item.name + '): ')).trim() || item.name;
  const description = (await prompt('Deskripsi baru: ')).trim();
  const stockInput = (await prompt('Stok baru (' + item.stock + '): ')).trim();
  const minStockInput = (await prompt('Stok minimal baru (' + item.minStock + '): ')).trim();
  const unit = (await prompt('Satuan baru (' + (item.unit || 'pcs') + '): ')).trim() || item.unit;

  const updates = { name, unit };
  if (description) updates.description = description;
  if (stockInput) updates.stock = parseInt(stockInput, 10);
  if (minStockInput) updates.minStock = parseInt(minStockInput, 10);

  await data.updateItem(id, updates);
  console.log('\nBarang berhasil diperbarui.');
  await pressEnter();
}

async function deleteItem() {
  printTitle('HAPUS BARANG');
  const items = await data.getItems();
  printItemsList(items);
  const id = await promptNumber('Masukkan ID barang yang akan dihapus: ');
  const item = await data.getItemById(id);
  if (!item) {
    console.log('\nBarang tidak ditemukan.');
    await pressEnter();
    return;
  }
  const ok = await confirm('Yakin hapus "' + item.name + '"?');
  if (!ok) {
    console.log('\nDibatalkan.');
    await pressEnter();
    return;
  }
  await data.deleteItem(id);
  console.log('\nBarang berhasil dihapus.');
  await pressEnter();
}

module.exports = { show };
