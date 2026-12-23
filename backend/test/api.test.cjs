const assert = require("node:assert/strict");
const fs = require("node:fs");
const { after, before, test } = require("node:test");
const bcrypt = require("bcrypt");
const path = require("node:path");
const { createApp } = require("../src/app");
const { createDatabase } = require("../src/db");

const db = createDatabase(":memory:");
const app = createApp({ db, jwtSecret: "test-secret-that-is-long-enough-for-signed-tokens", uploadDir: path.join(__dirname, "..", "uploads"), frontendUrl: "https://example.test" });
let server;
let baseUrl;
const tokens = {};

before(async () => {
  const timestamp = new Date().toISOString();
  for (const [email, role, name] of [
    ["admin@example.test", "admin", "Admin"],
    ["ceo@example.test", "ceo", "CEO"],
    ["customer@example.test", "customer", "Customer"],
    ["other@example.test", "customer", "Other"],
  ]) {
    const userId = `user-${role}-${email.split("@")[0]}`;
    const passwordHash = await bcrypt.hash("initial-password", 4);
    db.prepare(`INSERT INTO users(id, name, email, password_hash, role, status, permissions_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'active', '[]', ?, ?)`).run(userId, name, email, passwordHash, role, timestamp, timestamp);
  }
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
  for (const [role, email] of [
    ["admin", "admin@example.test"],
    ["ceo", "ceo@example.test"],
    ["customer", "customer@example.test"],
    ["other", "other@example.test"],
  ]) {
    const response = await request("/api/auth/login", { method: "POST", body: { email, password: "initial-password" } });
    assert.equal(response.status, 200);
    tokens[role] = response.body.token;
  }
});

after(() => {
  if (server) server.close();
  db.close();
});

async function request(url, options = {}, token) {
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  const response = await fetch(`${baseUrl}${url}`, {
    ...options,
    headers,
    body: options.body && !(options.body instanceof FormData) ? JSON.stringify(options.body) : options.body,
  });
  return { status: response.status, body: await response.json() };
}

test("auth returns token/user and each protected request checks current account status", async () => {
  const registered = await request("/api/auth/register", {
    method: "POST",
    body: { name: "New Customer", email: "new@example.test", phone: "123", password: "long-password" },
  });
  assert.equal(registered.status, 201);
  assert.ok(registered.body.token);
  assert.deepEqual(Object.keys(registered.body.user).sort(), ["email", "id", "invitationPending", "name", "permissions", "phone", "role", "status", "uid"]);
  const me = await request("/api/auth/me", {}, registered.body.token);
  assert.equal(me.body.user.email, "new@example.test");
  db.prepare("UPDATE users SET status = 'suspended' WHERE id = ?").run(registered.body.user.id);
  const suspended = await request("/api/auth/me", {}, registered.body.token);
  assert.equal(suspended.status, 401);
});

test("users shape is stable and customers can only edit their own basic profile", async () => {
  const list = await request("/api/users", {}, tokens.admin);
  assert.equal(list.status, 200);
  assert.ok(Array.isArray(list.body.users));
  assert.ok(list.body.users.every((user) => ["id", "uid", "name", "email", "phone", "role", "status", "permissions", "invitationPending"].every((key) => key in user)));
  const forbidden = await request("/api/users/user-customer-other", { method: "PATCH", body: { role: "admin" } }, tokens.customer);
  assert.equal(forbidden.status, 403);
  const own = await request("/api/users/user-customer-customer", { method: "PATCH", body: { name: "Updated Customer", phone: "555" } }, tokens.customer);
  assert.equal(own.status, 200);
  assert.equal(own.body.user.name, "Updated Customer");
  const deniedAdminUsers = await request("/api/users", {}, tokens.ceo);
  assert.ok(deniedAdminUsers.body.users.every((user) => user.role === "customer"));
});

test("public content shows published items only; managers can see drafts and filter", async () => {
  const draft = await request("/api/content", { method: "POST", body: { type: "course", title: "Private", status: "draft", description: "Draft" } }, tokens.ceo);
  const published = await request("/api/content", { method: "POST", body: { type: "course", title: "Public", status: "published", description: "Published" } }, tokens.admin);
  assert.equal(draft.status, 201);
  assert.equal(published.status, 201);
  const publicItems = await request("/api/content?type=course");
  assert.equal(publicItems.status, 200);
  assert.deepEqual(publicItems.body.items.map((item) => item.title), ["Public"]);
  const managerItems = await request("/api/content?type=course&status=all", {}, tokens.ceo);
  assert.deepEqual(managerItems.body.items.map((item) => item.title).sort(), ["Private", "Public"]);
  const allManagerItems = await request("/api/content?status=all", {}, tokens.admin);
  assert.deepEqual(allManagerItems.body.items.map((item) => item.title).sort(), ["Private", "Public"]);
  const drafts = await request("/api/content?type=course&scope=draft", {}, tokens.ceo);
  assert.deepEqual(drafts.body.items.map((item) => item.title), ["Private"]);
  const edited = await request(`/api/content/${draft.body.item.id}?type=course`, { method: "PUT", body: { status: "published" } }, tokens.ceo);
  assert.equal(edited.body.item.status, "published");
  const visibility = await request("/api/content?type=course&status=published");
  assert.equal(visibility.body.items.length, 2);
});

test("multipart CMS uploads are MIME-checked and stored under generated safe names", async () => {
  const form = new FormData();
  form.append("image", new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], { type: "image/png" }), "../../unsafe-name.png");
  form.append("type", "course");
  form.append("status", "draft");
  form.append("title", "Upload test");
  const created = await request("/api/content", { method: "POST", body: form }, tokens.admin);
  assert.equal(created.status, 201);
  assert.match(created.body.item.imagePath, /^[0-9a-f-]+\.png$/);
  assert.equal(fs.existsSync(path.join(app.locals.uploadDir, created.body.item.imagePath)), true);
  const mediaRecord = db.prepare("SELECT media_type, mime_type, size_bytes FROM media_files WHERE storage_path = ?").get(created.body.item.imagePath);
  assert.deepEqual(mediaRecord, { media_type: "image", mime_type: "image/png", size_bytes: 8 });
  const deleted = await request(`/api/content/${created.body.item.id}?type=course`, { method: "DELETE" }, tokens.admin);
  assert.equal(deleted.status, 200);
  assert.equal(fs.existsSync(path.join(app.locals.uploadDir, created.body.item.imagePath)), false);
  assert.equal(db.prepare("SELECT 1 FROM media_files WHERE storage_path = ?").get(created.body.item.imagePath), undefined);

  const forged = new FormData();
  forged.append("type", "course");
  forged.append("title", "Forged image");
  forged.append("image", new Blob(["not a PNG"], { type: "image/png" }), "image.png");
  const rejected = await request("/api/content", { method: "POST", body: forged }, tokens.admin);
  assert.equal(rejected.status, 415);
  assert.equal(rejected.body.code, "INVALID_FILE_CONTENT");
});

test("homepage section content publishes and stores upload metadata outside SQLite", async () => {
  const form = new FormData();
  form.append("type", "siteContent");
  form.append("section", "hero");
  form.append("sectionTitle", "Hero Section");
  form.append("key", "homepageHero");
  form.append("title", "Homepage Hero");
  form.append("heading", "Build your future");
  form.append("description", "Financial education for everyone.");
  form.append("buttonText", "Get started");
  form.append("buttonLink", "/register");
  form.append("status", "published");
  form.append("image", new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], { type: "image/png" }), "hero.png");
  const created = await request("/api/content", { method: "POST", body: form }, tokens.ceo);
  assert.equal(created.status, 201);
  assert.equal(created.body.item.status, "published");
  assert.equal(created.body.item.section, "hero");
  assert.equal(db.prepare("SELECT title FROM website_sections WHERE slug = 'hero'").get().title, "Hero Section");
  assert.equal(db.prepare("SELECT media_type FROM media_files WHERE content_id = ?").get(created.body.item.id).media_type, "image");
  const publicContent = await request("/api/content?type=siteContent");
  assert.ok(publicContent.body.items.some((item) => item.key === "homepageHero"));
});

test("invitation creation is role-limited and invitation token is one-time", async () => {
  const prohibited = await request("/api/invitations", { method: "POST", body: { name: "CEO", email: "newceo@example.test", role: "ceo" } }, tokens.ceo);
  assert.equal(prohibited.status, 403);
  const invited = await request("/api/invitations", {
    method: "POST",
    body: { name: "Invite", email: "invite@example.test", phone: "321", role: "customer" },
  }, tokens.admin);
  assert.equal(invited.status, 201);
  assert.equal(invited.body.emailSent, false);
  assert.match(invited.body.invitationUrl, /invitation=/);
  assert.equal(invited.body.invitation.email, "invite@example.test");
  const token = new URL(invited.body.invitationUrl).searchParams.get("invitation");
  const accepted = await request("/api/invitations/accept", { method: "POST", body: { invitation: token, password: "new-password" } });
  assert.equal(accepted.status, 201);
  assert.equal(accepted.body.user.status, "active");
  const replay = await request("/api/invitations/accept", { method: "POST", body: { invitation: token, password: "another-password" } });
  assert.equal(replay.status, 400);
});

test("authorized managers can issue a one-time password reset link for managed accounts", async () => {
  const protectedAccount = await request("/api/users/user-ceo-ceo/reset-password", { method: "POST" }, tokens.ceo);
  assert.equal(protectedAccount.status, 403);
  const issued = await request("/api/users/user-customer-customer/reset-password", { method: "POST" }, tokens.admin);
  assert.equal(issued.status, 200);
  assert.equal(issued.body.emailSent, false);
  const resetToken = new URL(issued.body.resetUrl).searchParams.get("token");
  assert.ok(resetToken);
  const reset = await request("/api/auth/reset-password", {
    method: "POST",
    body: { token: resetToken, password: "replacement-password" },
  });
  assert.equal(reset.status, 200);
  const login = await request("/api/auth/login", {
    method: "POST",
    body: { email: "customer@example.test", password: "replacement-password" },
  });
  assert.equal(login.status, 200);
  const replay = await request("/api/auth/reset-password", {
    method: "POST",
    body: { token: resetToken, password: "another-replacement" },
  });
  assert.equal(replay.status, 400);
});

test("audit log endpoint returns {logs} and payments are scoped to the customer", async () => {
  const deniedCreate = await request("/api/payments", { method: "POST", body: { amount: 25, currency: "USD" } }, tokens.customer);
  assert.equal(deniedCreate.status, 403);
  const create = await request("/api/payments", {
    method: "POST",
    body: { userId: "user-customer-customer", amount: 25, currency: "USD" },
  }, tokens.admin);
  assert.equal(create.status, 201);
  const self = await request("/api/payments", {}, tokens.customer);
  assert.equal(self.body.payments.length, 1);
  const other = await request("/api/payments", {}, tokens.other);
  assert.equal(other.body.payments.length, 0);
  const manager = await request("/api/payments", {}, tokens.admin);
  assert.equal(manager.body.payments.length, 1);
  const paymentUpdate = await request("/api/payments", { method: "PATCH", body: { id: create.body.payment.id, status: "paid" } }, tokens.admin);
  assert.equal(paymentUpdate.body.payment.status, "paid");
  const logs = await request("/api/audit-logs", {}, tokens.admin);
  assert.ok(Array.isArray(logs.body.logs));
  const unauthorized = await request("/api/audit-logs", {}, tokens.customer);
  assert.equal(unauthorized.status, 403);
  const ceoPayments = await request("/api/payments", {}, tokens.ceo);
  assert.equal(ceoPayments.status, 403);
});
