require("dotenv").config();
const bcrypt = require("bcrypt");
const crypto = require("node:crypto");
const path = require("node:path");
const { createDatabase } = require("../src/db");

async function main() {
  const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || "");
  const name = String(process.env.ADMIN_NAME || "").trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || !name) {
    throw new Error("Set ADMIN_EMAIL, ADMIN_PASSWORD (at least 12 characters), and ADMIN_NAME.");
  }
  const filename = process.env.SQLITE_PATH || path.join(__dirname, "..", "data.sqlite");
  const db = createDatabase(filename);
  try {
    const existing = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (existing && existing.role !== "admin") throw new Error("That email already belongs to a non-admin account.");
    const passwordHash = await bcrypt.hash(password, 12);
    const timestamp = new Date().toISOString();
    if (existing) {
      db.prepare("UPDATE users SET name = ?, password_hash = ?, status = 'active', updated_at = ? WHERE id = ?")
        .run(name, passwordHash, timestamp, existing.id);
      console.log(`Administrator credentials updated for ${email}.`);
    } else {
      db.prepare(`INSERT INTO users(id, name, email, password_hash, role, status, permissions_json, created_at, updated_at)
        VALUES (?, ?, ?, ?, 'admin', 'active', '[]', ?, ?)`)
        .run(crypto.randomUUID(), name, email, passwordHash, timestamp, timestamp);
      console.log(`Administrator created for ${email}.`);
    }
  } finally {
    db.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
