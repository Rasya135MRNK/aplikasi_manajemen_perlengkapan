const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prompt(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function promptNumber(question, min, max) {
  while (true) {
    const answer = await prompt(question);
    const num = parseInt(answer, 10);
    if (!isNaN(num) && (min === undefined || num >= min) && (max === undefined || num <= max)) {
      return num;
    }
    console.log('Input tidak valid. Masukkan angka yang sesuai.\n');
  }
}

async function confirm(question) {
  while (true) {
    const answer = (await prompt(question + ' (y/n): ')).trim().toLowerCase();
    if (answer === 'y' || answer === 'yes') return true;
    if (answer === 'n' || answer === 'no') return false;
    console.log('Jawab dengan y atau n.\n');
  }
}

async function pressEnter() {
  await prompt('Tekan Enter untuk melanjutkan...');
}

function close() {
  rl.close();
}

module.exports = {
  prompt,
  promptNumber,
  confirm,
  pressEnter,
  close,
};
