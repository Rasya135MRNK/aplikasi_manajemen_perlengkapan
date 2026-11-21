function printTable(headers, rows) {
  const data = Array.isArray(rows) ? rows : [];
  if (data.length === 0) {
    console.log('  (Tidak ada data)');
    return;
  }

  const widths = headers.map((header, i) => {
    const colWidth = Math.max(
      String(header).length,
      ...data.map((row) => String(row[i] === null || row[i] === undefined ? '' : row[i]).length)
    );
    return colWidth;
  });

  const border = '+-' + widths.map((w) => '-'.repeat(w)).join('-+-') + '-+';
  const formatRow = (row) =>
    '| ' + row.map((cell, i) => String(cell === null || cell === undefined ? '' : cell).padEnd(widths[i])).join(' | ') + ' |';

  console.log(border);
  console.log(formatRow(headers));
  console.log(border);
  data.forEach((row) => console.log(formatRow(row)));
  console.log(border);
  console.log('');
}

function printCard(title, value) {
  console.log('  ' + title.padEnd(28) + ': ' + value);
}

function printTitle(title) {
  console.log('\n================== ' + title + ' ==================\n');
}

function printSubmenu(title, options) {
  console.log('\n-- ' + title + ' --');
  options.forEach((option) => console.log('   ' + option));
  console.log('');
}

module.exports = { printTable, printCard, printTitle, printSubmenu };
