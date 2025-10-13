// Run: node tools/hash.js admin123
import bcrypt from 'bcryptjs';

const pwd = process.argv[2];
if (!pwd) {
  console.error('Usage: node tools/hash.js <password>');
  process.exit(1);
}

const hash = await bcrypt.hash(pwd, 10);
console.log('passwordHash =', hash);
