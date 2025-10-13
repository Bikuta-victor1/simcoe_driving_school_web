// Beginner-friendly script: it hashes "admin123" and immediately verifies it.
// Run with: node tools/make-and-check.js

import bcrypt from "bcryptjs";

const password = "admin123";                 // 1) the plain password you want
const rounds = 10;                           // 2) salt rounds (10 is fine for dev)

const hash = await bcrypt.hash(password, rounds);  // 3) create the bcrypt hash
console.log("🧂 Generated bcrypt hash:\n", hash);

const ok = await bcrypt.compare(password, hash);    // 4) verify right away
console.log("✅ Compare with admin123:", ok);        // should print: true
