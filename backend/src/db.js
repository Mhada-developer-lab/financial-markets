const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");

const CONTENT_TABLES = Object.freeze({
  course: "courses",
  signal: "signals",
  book: "books",
  liveClass: "live_classes",
  siteContent: "website_content",
  testimonial: "testimonials",
  teamMember: "team_members",
});

function createDatabase(filename = process.env.SQLITE_PATH || path.join(__dirname, "..", "data.sqlite")) {
  if (filename !== ":memory:") fs.mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
  const db = new Database(filename);
  db.pragma("foreign_keys = ON");
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT,
      role TEXT NOT NULL CHECK (role IN ('admin', 'ceo', 'customer')),
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'invited', 'suspended', 'deactivated')),
      permissions_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS invitations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      accepted_at TEXT,
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS invitations_user_idx ON invitations(user_id);
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS content_items (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL CHECK (type IN ('course', 'signal', 'book', 'liveClass', 'siteContent', 'testimonial', 'teamMember')),
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
      owner_uid TEXT REFERENCES users(id) ON DELETE SET NULL,
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS content_visibility_idx ON content_items(type, status, updated_at);
    CREATE TABLE IF NOT EXISTS courses (id TEXT PRIMARY KEY REFERENCES content_items(id) ON DELETE CASCADE, fields_json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS signals (id TEXT PRIMARY KEY REFERENCES content_items(id) ON DELETE CASCADE, fields_json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS books (id TEXT PRIMARY KEY REFERENCES content_items(id) ON DELETE CASCADE, fields_json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS live_classes (id TEXT PRIMARY KEY REFERENCES content_items(id) ON DELETE CASCADE, fields_json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS website_content (id TEXT PRIMARY KEY REFERENCES content_items(id) ON DELETE CASCADE, fields_json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS website_sections (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS media_files (
      id TEXT PRIMARY KEY,
      content_id TEXT NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
      media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video', 'pdf')),
      storage_path TEXT NOT NULL UNIQUE,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL CHECK (size_bytes >= 0),
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS media_content_idx ON media_files(content_id);
    CREATE TABLE IF NOT EXISTS testimonials (id TEXT PRIMARY KEY REFERENCES content_items(id) ON DELETE CASCADE, fields_json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS team_members (id TEXT PRIMARY KEY REFERENCES content_items(id) ON DELETE CASCADE, fields_json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      amount REAL NOT NULL CHECK (amount >= 0),
      currency TEXT NOT NULL DEFAULT 'USD',
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
      method TEXT NOT NULL DEFAULT '',
      reference TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS payments_user_idx ON payments(user_id, created_at);
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_uid TEXT REFERENCES users(id) ON DELETE SET NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      details_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS audit_created_idx ON audit_logs(created_at);
  `);
  db.prepare("INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES (?, ?)").run(1, new Date().toISOString());
  const timestamp = new Date().toISOString();
  db.prepare("INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES (?, ?)").run(2, timestamp);
  const addSection = db.prepare("INSERT OR IGNORE INTO website_sections(slug, title, sort_order, updated_at) VALUES (?, ?, ?, ?)");
  [
    ["hero", "Hero Section", 1],
    ["banners", "Banners & Images", 2],
    ["videos", "Videos & Links", 3],
    ["market", "Market Information", 4],
    ["courses-signals", "Courses & Signals", 5],
    ["testimonials-team", "Testimonials & Team", 6],
    ["announcements", "Announcements", 7],
    ["footer", "Footer & Contacts", 8],
  ].forEach(([slug, title, order]) => addSection.run(slug, title, order, timestamp));
  return db;
}

module.exports = { createDatabase, CONTENT_TABLES };
