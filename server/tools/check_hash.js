// Usage: node tools/check-hash.js "<hash-in-db>" admin123
import bcrypt from "bcryptjs";

const hash = process.argv[2];
const pwd  = process.argv[3];

if (!hash || !pwd) {
  console.error('Usage: node tools/check-hash.js "<hash>" <password>');
  process.exit(1);
}

const ok = await bcrypt.compare(pwd, hash);
console.log("Compare result:", ok);