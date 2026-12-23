const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const bcrypt = require("bcrypt");
const cors = require("cors");
const express = require("express");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const nodemailer = require("nodemailer");
const { CONTENT_TABLES } = require("./db");

const STATUSES = new Set(["active", "suspended", "deactivated"]);
const PERMISSIONS = new Set(["courses.manage", "signals.manage", "books.manage", "liveClasses.manage", "support.manage"]);
const EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};
const FILE_SIGNATURES = {
  "image/jpeg": (buffer) => buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  "image/png": (buffer) => buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (buffer) => buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP",
  "image/gif": (buffer) => ["GIF87a", "GIF89a"].includes(buffer.toString("ascii", 0, 6)),
  "application/pdf": (buffer) => buffer.toString("ascii", 0, 5) === "%PDF-",
  "video/mp4": (buffer) => buffer.toString("ascii", 4, 8) === "ftyp",
  "video/webm": (buffer) => buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])),
};
const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

function apiError(status, code, message) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  return error;
}

function cleanUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    uid: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    permissions: JSON.parse(row.permissions_json || "[]"),
    invitationPending: row.status === "invited",
  };
}

function configuredMailer(env) {
  if (!env.SMTP_HOST || !env.SMTP_FROM) return null;
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT || 587),
    secure: env.SMTP_SECURE === "true",
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD || "" } : undefined,
  });
}

function createApp(options = {}) {
  const db = options.db;
  if (!db) throw new Error("createApp requires a SQLite database instance.");
  const env = options.env || process.env;
  const jwtSecret = options.jwtSecret || env.JWT_SECRET;
  if (!jwtSecret) throw new Error("JWT_SECRET must be configured.");
  const uploadDir = path.resolve(options.uploadDir || env.UPLOAD_DIR || path.join(__dirname, "..", "uploads"));
  fs.mkdirSync(uploadDir, { recursive: true });
  const app = express();
  const mailer = options.mailer || configuredMailer(env);
  const frontendUrl = (options.frontendUrl || env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
  const publicApiUrl = (options.publicApiUrl || env.PUBLIC_API_URL || "").replace(/\/+$/, "");

  app.disable("x-powered-by");
  if (env.CORS_ORIGIN) {
    app.use(cors({ origin: env.CORS_ORIGIN.split(",").map((origin) => origin.trim()) }));
  }
  app.use(express.json({ limit: "1mb" }));
  app.use("/uploads", express.static(uploadDir, { dotfiles: "deny", index: false, maxAge: "1d" }));

  const upload = multer({
    storage: multer.diskStorage({
      destination: (_req, _file, callback) => callback(null, uploadDir),
      filename: (_req, file, callback) => callback(null, `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`),
    }),
    limits: { fileSize: 100 * 1024 * 1024, files: 2, fields: 100, fieldSize: 1024 * 1024 },
    fileFilter: (req, file, callback) => {
      const image = file.fieldname === "image";
      const validImage = image && ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype);
      const validMedia = file.fieldname === "media" && ["application/pdf", "video/mp4", "video/webm"].includes(file.mimetype);
      if (!validImage && !validMedia) return callback(apiError(415, "UNSUPPORTED_UPLOAD", "Unsupported file type for this content."));
      callback(null, true);
    },
  }).fields([{ name: "image", maxCount: 1 }, { name: "media", maxCount: 1 }]);

  function audit(actor, action, entityType, entityId, details = {}) {
    db.prepare(`INSERT INTO audit_logs(id, actor_uid, actor_role, action, entity_type, entity_id, details_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(id(), actor?.id || null, actor?.role || "system", action, entityType, entityId || null, JSON.stringify(details), now());
  }

  function authenticate(req, _res, next) {
    const header = req.get("authorization") || "";
    const match = /^Bearer\s+(.+)$/i.exec(header);
    if (!match) return next(apiError(401, "AUTH_REQUIRED", "Authentication is required."));
    let claims;
    try {
      claims = jwt.verify(match[1], jwtSecret);
    } catch {
      return next(apiError(401, "INVALID_TOKEN", "Your session is invalid or expired."));
    }
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(claims.sub);
    if (!user || user.status !== "active") return next(apiError(401, "ACCOUNT_INACTIVE", "This account is unavailable."));
    req.user = cleanUser(user);
    next();
  }

  function roles(...allowed) {
    return (req, _res, next) => {
      if (!req.user) return next(apiError(401, "AUTH_REQUIRED", "Authentication is required."));
      if (!allowed.includes(req.user.role)) return next(apiError(403, "FORBIDDEN", "You do not have permission to perform this action."));
      next();
    };
  }

  function managerCanAccessTarget(actor, target) {
    return actor.role === "admin" || (actor.role === "ceo" && target.role === "customer");
  }

  function authResult(user) {
    const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: env.JWT_EXPIRES_IN || "12h", issuer: "financial-market-api" });
    return { token, user: cleanUser(user) };
  }

  async function sendMail(message) {
    if (!mailer) return false;
    await mailer.sendMail({ from: env.SMTP_FROM, ...message });
    return true;
  }

  app.get("/api/health", (_req, res) => {
    db.prepare("SELECT 1").get();
    res.json({ status: "ok", database: "ok" });
  });

  app.post("/api/auth/register", async (req, res) => {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const password = String(req.body.password || "");
    if (!name || name.length > 100 || phone.length > 30 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      throw apiError(400, "INVALID_INPUT", "A valid name and email address are required.");
    }
    if (password.length < 8 || password.length > 128) throw apiError(400, "INVALID_PASSWORD", "Password must be between 8 and 128 characters.");
    if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(email)) throw apiError(409, "EMAIL_EXISTS", "An account with this email already exists.");
    const timestamp = now();
    const userId = id();
    const passwordHash = await bcrypt.hash(password, 12);
    db.prepare(`INSERT INTO users(id, name, email, phone, password_hash, role, status, permissions_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'customer', 'active', '[]', ?, ?)`).run(userId, name, email, phone, passwordHash, timestamp, timestamp);
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    audit(user, "auth.register", "user", userId);
    res.status(201).json(authResult(user));
  });

  app.post("/api/auth/login", async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!row || row.status !== "active" || !row.password_hash || !(await bcrypt.compare(password, row.password_hash))) {
      throw apiError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
    }
    audit(cleanUser(row), "auth.login", "user", row.id);
    res.json(authResult(row));
  });

  app.get("/api/auth/me", authenticate, (req, res) => res.json({ user: req.user }));

  app.post("/api/auth/forgot-password", async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const row = db.prepare("SELECT * FROM users WHERE email = ? AND status = 'active'").get(email);
    if (row) {
      const token = crypto.randomBytes(32).toString("base64url");
      const timestamp = now();
      db.prepare("DELETE FROM password_reset_tokens WHERE user_id = ? OR expires_at < ?").run(row.id, timestamp);
      db.prepare(`INSERT INTO password_reset_tokens(id, user_id, token_hash, expires_at, created_at)
        VALUES (?, ?, ?, ?, ?)`).run(id(), row.id, hashToken(token), new Date(Date.now() + 60 * 60 * 1000).toISOString(), timestamp);
      try {
        await sendMail({
          to: row.email,
          subject: "Reset your FM Wealth Gain password",
          text: `Use this one-time link within one hour: ${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`,
        });
      } catch (error) {
        console.error("Password reset email delivery failed:", error.message);
      }
    }
    res.json({ message: "If an account exists for that email, password reset instructions will be sent." });
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    const token = String(req.body.token || "");
    const password = String(req.body.password || "");
    if (!token || password.length < 8 || password.length > 128) throw apiError(400, "INVALID_RESET", "A valid reset token and password of at least 8 characters are required.");
    const reset = db.prepare(`SELECT * FROM password_reset_tokens
      WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?`).get(hashToken(token), now());
    if (!reset) throw apiError(400, "INVALID_RESET", "This password reset link is invalid or expired.");
    const passwordHash = await bcrypt.hash(password, 12);
    const transaction = db.transaction(() => {
      db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").run(passwordHash, now(), reset.user_id);
      db.prepare("UPDATE password_reset_tokens SET used_at = ? WHERE id = ?").run(now(), reset.id);
      db.prepare("UPDATE password_reset_tokens SET used_at = ? WHERE user_id = ? AND used_at IS NULL").run(now(), reset.user_id);
    });
    transaction();
    const user = cleanUser(db.prepare("SELECT * FROM users WHERE id = ?").get(reset.user_id));
    audit(user, "auth.password_reset", "user", reset.user_id);
    res.json({ message: "Password updated successfully." });
  });

  app.get("/api/users", authenticate, roles("admin", "ceo"), (req, res) => {
    const rows = req.user.role === "admin"
      ? db.prepare("SELECT * FROM users ORDER BY created_at DESC").all()
      : db.prepare("SELECT * FROM users WHERE role = 'customer' ORDER BY created_at DESC").all();
    res.json({ users: rows.map(cleanUser) });
  });

  app.get("/api/users/:id", authenticate, (req, res) => {
    const target = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (!target) throw apiError(404, "USER_NOT_FOUND", "User not found.");
    const self = target.id === req.user.id;
    if (!self && !managerCanAccessTarget(req.user, target)) throw apiError(403, "FORBIDDEN", "You cannot view this user.");
    res.json({ user: cleanUser(target) });
  });

  app.patch("/api/users/:id", authenticate, (req, res) => {
    const target = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (!target) throw apiError(404, "USER_NOT_FOUND", "User not found.");
    const self = target.id === req.user.id;
    const manager = !self && managerCanAccessTarget(req.user, target);
    if (!self && !manager) throw apiError(403, "FORBIDDEN", "You cannot edit this user.");
    const body = req.body || {};
    const name = body.name === undefined ? target.name : String(body.name).trim();
    const phone = body.phone === undefined ? target.phone : String(body.phone).trim();
    if (!name || name.length > 100 || phone.length > 30) throw apiError(400, "INVALID_INPUT", "Name and phone values are invalid.");
    const updates = { name, phone };
    if (manager) {
      if (body.status !== undefined) {
        if (!STATUSES.has(body.status)) throw apiError(400, "INVALID_STATUS", "Unsupported user status.");
        updates.status = body.status;
      }
      if (body.permissions !== undefined) {
        if (!Array.isArray(body.permissions) || body.permissions.some((value) => !PERMISSIONS.has(value))) {
          throw apiError(400, "INVALID_PERMISSIONS", "One or more permissions are not supported.");
        }
        updates.permissions_json = JSON.stringify([...new Set(body.permissions)]);
      }
      if (body.role !== undefined) {
        if (req.user.role !== "admin" || target.role === "admin" || !["ceo", "customer"].includes(body.role)) {
          throw apiError(403, "ROLE_CHANGE_FORBIDDEN", "Only an administrator can assign CEO or customer roles.");
        }
        updates.role = body.role;
      }
      if (target.role === "admin" && req.user.role !== "admin") throw apiError(403, "FORBIDDEN", "Administrator accounts are protected.");
    } else if (Object.keys(body).some((key) => !["name", "phone"].includes(key))) {
      throw apiError(403, "PROFILE_FIELDS_ONLY", "You may only edit your own name and phone number.");
    }
    db.prepare(`UPDATE users SET name = ?, phone = ?, status = ?, permissions_json = ?, role = ?, updated_at = ? WHERE id = ?`)
      .run(name, phone, updates.status || target.status, updates.permissions_json || target.permissions_json, updates.role || target.role, now(), target.id);
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(target.id);
    audit(req.user, "user.update", "user", target.id, { fields: Object.keys(updates), targetRole: user.role });
    res.json({ user: cleanUser(user) });
  });

  app.post("/api/invitations", authenticate, roles("admin", "ceo"), async (req, res) => {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const role = String(req.body.role || "customer");
    const permissions = req.body.permissions === undefined ? [] : req.body.permissions;
    if (!name || name.length > 100 || phone.length > 30 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      throw apiError(400, "INVALID_INPUT", "Name and a valid email address are required.");
    }
    if (!["customer", ...(req.user.role === "admin" ? ["ceo"] : [])].includes(role)) {
      throw apiError(403, "INVITATION_ROLE_FORBIDDEN", "You cannot invite a user with this role.");
    }
    if (!Array.isArray(permissions) || permissions.some((permission) => !PERMISSIONS.has(permission))) {
      throw apiError(400, "INVALID_PERMISSIONS", "One or more permissions are not supported.");
    }
    if (role !== "customer" && permissions.length) throw apiError(400, "INVALID_PERMISSIONS", "Permissions can only be assigned to customers.");
    if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(email)) throw apiError(409, "EMAIL_EXISTS", "An account with this email already exists.");
    const userId = id();
    const invitationId = id();
    const token = crypto.randomBytes(32).toString("base64url");
    const timestamp = now();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const transaction = db.transaction(() => {
      db.prepare(`INSERT INTO users(id, name, email, phone, role, status, permissions_json, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, 'invited', ?, ?, ?)`).run(userId, name, email, phone, role, JSON.stringify([...new Set(permissions)]), timestamp, timestamp);
      db.prepare(`INSERT INTO invitations(id, user_id, token_hash, expires_at, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?)`).run(invitationId, userId, hashToken(token), expiresAt, req.user.id, timestamp);
    });
    transaction();
    const invitationUrl = `${frontendUrl}/register?invitation=${encodeURIComponent(token)}`;
    let emailSent = false;
    try {
      emailSent = await sendMail({ to: email, subject: "You are invited to FM Wealth Gain", text: `Complete your account using this one-time link (expires in 7 days): ${invitationUrl}` });
    } catch (error) {
      console.error("Invitation email delivery failed:", error.message);
    }
    const invitation = { id: invitationId, userId, email, role, expiresAt };
    audit(req.user, "invitation.create", "invitation", invitationId, { targetRole: role });
    res.status(201).json({ invitation, invitationUrl, emailSent });
  });

  app.post("/api/invitations/accept", async (req, res) => {
    const token = String(req.body.invitation || req.body.token || "");
    const password = String(req.body.password || "");
    if (!token || password.length < 8 || password.length > 128) throw apiError(400, "INVALID_INVITATION", "A valid invitation and password of at least 8 characters are required.");
    const invitation = db.prepare(`SELECT i.*, u.email, u.name FROM invitations i JOIN users u ON u.id = i.user_id
      WHERE i.token_hash = ? AND i.accepted_at IS NULL AND i.expires_at > ?`).get(hashToken(token), now());
    if (!invitation) throw apiError(400, "INVALID_INVITATION", "This invitation is invalid or expired.");
    const passwordHash = await bcrypt.hash(password, 12);
    const transaction = db.transaction(() => {
      db.prepare("UPDATE users SET password_hash = ?, status = 'active', updated_at = ? WHERE id = ?").run(passwordHash, now(), invitation.user_id);
      db.prepare("UPDATE invitations SET accepted_at = ? WHERE id = ?").run(now(), invitation.id);
    });
    transaction();
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(invitation.user_id);
    audit(cleanUser(user), "invitation.accept", "invitation", invitation.id);
    res.status(201).json(authResult(user));
  });

  app.post("/api/invitations/:id/resend", authenticate, roles("admin", "ceo"), async (req, res) => {
    const target = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (!target) throw apiError(404, "USER_NOT_FOUND", "User not found.");
    if (!managerCanAccessTarget(req.user, target)) throw apiError(403, "FORBIDDEN", "You cannot resend this invitation.");
    if (target.status !== "invited") throw apiError(409, "INVITATION_NOT_PENDING", "This user does not have a pending invitation.");
    const token = crypto.randomBytes(32).toString("base64url");
    const timestamp = now();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const invitationId = id();
    db.prepare("UPDATE invitations SET accepted_at = ? WHERE user_id = ? AND accepted_at IS NULL").run(timestamp, target.id);
    db.prepare(`INSERT INTO invitations(id, user_id, token_hash, expires_at, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?)`).run(invitationId, target.id, hashToken(token), expiresAt, req.user.id, timestamp);
    const invitationUrl = `${frontendUrl}/register?invitation=${encodeURIComponent(token)}`;
    let emailSent = false;
    try {
      emailSent = await sendMail({ to: target.email, subject: "Your FM Wealth Gain invitation", text: `Complete your account using this one-time link: ${invitationUrl}` });
    } catch (error) {
      console.error("Invitation email delivery failed:", error.message);
    }
    audit(req.user, "invitation.resend", "invitation", invitationId, { userId: target.id });
    res.json({ invitation: { id: invitationId, userId: target.id, email: target.email, role: target.role, expiresAt }, invitationUrl, emailSent });
  });

  app.post("/api/users/:id/reset-password", authenticate, roles("admin", "ceo"), async (req, res) => {
    const target = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (!target) throw apiError(404, "USER_NOT_FOUND", "User not found.");
    if (!managerCanAccessTarget(req.user, target)) throw apiError(403, "FORBIDDEN", "You cannot reset this user's password.");
    if (target.status !== "active") throw apiError(409, "ACCOUNT_INACTIVE", "Only active accounts can reset their password.");
    const token = crypto.randomBytes(32).toString("base64url");
    const timestamp = now();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    db.prepare("DELETE FROM password_reset_tokens WHERE user_id = ? OR expires_at < ?").run(target.id, timestamp);
    db.prepare(`INSERT INTO password_reset_tokens(id, user_id, token_hash, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?)`).run(id(), target.id, hashToken(token), expiresAt, timestamp);
    const resetUrl = `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;
    let emailSent = false;
    try {
      emailSent = await sendMail({
        to: target.email,
        subject: "Reset your FM Wealth Gain password",
        text: `Use this one-time link within one hour: ${resetUrl}`,
      });
    } catch (error) {
      console.error("Password reset email delivery failed:", error.message);
    }
    audit(req.user, "user.password_reset_requested", "user", target.id);
    res.json({ emailSent, resetUrl: emailSent ? null : resetUrl, expiresAt });
  });

  function parseContentPayload(req) {
    const payload = { ...(req.body || {}) };
    delete payload.image;
    delete payload.media;
    if (req.file) delete payload.file;
    const files = req.files || {};
    const imageFile = files.image?.[0];
    const mediaFile = files.media?.[0];
    const isVideo = ["video/mp4", "video/webm"].includes(mediaFile?.mimetype);
    const validBookPdf = payload.type === "book" && mediaFile?.mimetype === "application/pdf";
    const validCourseVideo = payload.type === "course" && isVideo;
    const validHomepageVideo = payload.type === "siteContent" && payload.section === "videos" && isVideo;
    if (mediaFile && !validBookPdf && !validCourseVideo && !validHomepageVideo) {
      throw apiError(415, "UNSUPPORTED_UPLOAD", "PDF files are only allowed for books; videos are allowed for courses and homepage video links.");
    }
    if (imageFile && imageFile.size > 10 * 1024 * 1024) throw apiError(413, "UPLOAD_TOO_LARGE", "Image uploads are limited to 10 MB.");
    if (mediaFile && mediaFile.size > (payload.type === "book" ? 25 : 100) * 1024 * 1024) {
      throw apiError(413, "UPLOAD_TOO_LARGE", payload.type === "book" ? "Book PDFs are limited to 25 MB." : "Course videos are limited to 100 MB.");
    }
    if (imageFile) {
      const filename = path.basename(imageFile.filename);
      payload.imageUrl = `${publicApiUrl}/uploads/${filename}`;
      payload.imagePath = filename;
      payload.imageMimeType = imageFile.mimetype;
      payload.imageSize = imageFile.size;
    }
    if (mediaFile) {
      const filename = path.basename(mediaFile.filename);
      if (payload.type === "book") {
        payload.pdfUrl = `${publicApiUrl}/uploads/${filename}`;
        payload.pdfPath = filename;
        payload.pdfMimeType = mediaFile.mimetype;
        payload.pdfSize = mediaFile.size;
      } else {
        payload.videoUrl = `${publicApiUrl}/uploads/${filename}`;
        payload.videoPath = filename;
        payload.videoMimeType = mediaFile.mimetype;
        payload.videoSize = mediaFile.size;
      }
      payload.mediaUrl = `${publicApiUrl}/uploads/${filename}`;
    }
    return payload;
  }

  function validateUploadedFiles(req) {
    for (const file of Object.values(req.files || {}).flat()) {
      const signatureMatches = FILE_SIGNATURES[file.mimetype];
      const signature = Buffer.alloc(16);
      const fd = fs.openSync(file.path, "r");
      let bytesRead;
      try {
        bytesRead = fs.readSync(fd, signature, 0, signature.length, 0);
      } finally {
        fs.closeSync(fd);
      }
      if (!signatureMatches || !signatureMatches(signature.subarray(0, bytesRead))) {
        throw apiError(415, "INVALID_FILE_CONTENT", "Uploaded file content does not match its MIME type.");
      }
    }
  }

  function contentItem(row) {
    return {
      id: row.id,
      ...JSON.parse(row.payload_json),
      type: row.type,
      status: row.status,
      ownerUid: row.owner_uid,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  function removeUpload(filename) {
    if (typeof filename !== "string" || !filename || path.basename(filename) !== filename) return;
    const target = path.resolve(uploadDir, filename);
    if (target.startsWith(`${uploadDir}${path.sep}`)) {
      fs.rmSync(target, { force: true });
      db.prepare("DELETE FROM media_files WHERE storage_path = ?").run(filename);
    }
  }

  function saveContent(type, contentId, status, ownerUid, payload, createdAt) {
    const timestamp = now();
    const table = CONTENT_TABLES[type];
    const transaction = db.transaction(() => {
      if (createdAt) {
        db.prepare(`UPDATE content_items SET type = ?, status = ?, owner_uid = ?, payload_json = ?, updated_at = ? WHERE id = ?`)
          .run(type, status, ownerUid, JSON.stringify(payload), timestamp, contentId);
        for (const [otherType, otherTable] of Object.entries(CONTENT_TABLES)) {
          if (otherType !== type) db.prepare(`DELETE FROM ${otherTable} WHERE id = ?`).run(contentId);
        }
      } else {
        db.prepare(`INSERT INTO content_items(id, type, status, owner_uid, payload_json, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)`).run(contentId, type, status, ownerUid, JSON.stringify(payload), timestamp, timestamp);
      }
      db.prepare(`INSERT INTO ${table}(id, fields_json) VALUES (?, ?)
        ON CONFLICT(id) DO UPDATE SET fields_json = excluded.fields_json`).run(contentId, JSON.stringify(payload));
      if (type === "siteContent" && payload.section) {
        db.prepare(`INSERT INTO website_sections(slug, title, updated_at) VALUES (?, ?, ?)
          ON CONFLICT(slug) DO UPDATE SET title = excluded.title, updated_at = excluded.updated_at`)
          .run(payload.section, payload.sectionTitle || payload.section, timestamp);
      }
      const media = [
        ["image", payload.imagePath, payload.imageMimeType, payload.imageSize],
        ["video", payload.videoPath, payload.videoMimeType, payload.videoSize],
        ["pdf", payload.pdfPath, payload.pdfMimeType, payload.pdfSize],
      ];
      for (const [mediaType, storagePath, mimeType, sizeBytes] of media) {
        if (!storagePath) continue;
        db.prepare(`INSERT INTO media_files(id, content_id, media_type, storage_path, mime_type, size_bytes, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(storage_path) DO UPDATE SET content_id = excluded.content_id,
            media_type = excluded.media_type, mime_type = excluded.mime_type, size_bytes = excluded.size_bytes`)
          .run(id(), contentId, mediaType, storagePath, mimeType || "application/octet-stream", Number(sizeBytes) || 0, timestamp);
      }
    });
    transaction();
    return db.prepare("SELECT * FROM content_items WHERE id = ?").get(contentId);
  }

  app.get("/api/content", (req, res, next) => {
    const type = req.query.type;
    if (type && !CONTENT_TABLES[type]) return next(apiError(400, "INVALID_CONTENT_TYPE", "Unsupported content type."));
    const status = req.query.status || req.query.scope;
    if (status && !["all", "published", "draft"].includes(status)) return next(apiError(400, "INVALID_STATUS", "Unsupported content status scope."));
    const manager = Boolean(req.headers.authorization);
    const proceed = () => {
      const canSeeDrafts = manager && req.user && ["admin", "ceo"].includes(req.user.role);
      const conditions = [];
      const params = [];
      if (type) { conditions.push("type = ?"); params.push(type); }
      if (!canSeeDrafts) conditions.push("status = 'published'");
      else if (status && status !== "all") { conditions.push("status = ?"); params.push(status); }
      const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
      const rows = db.prepare(`SELECT * FROM content_items ${where} ORDER BY updated_at DESC`).all(...params);
      res.json({ items: rows.map(contentItem) });
    };
    if (!manager) return proceed();
    authenticate(req, res, (error) => {
      if (error) {
        if (error.status === 401) return proceed();
        return next(error);
      }
      proceed();
    });
  });

  app.post("/api/content", authenticate, roles("admin", "ceo"), (req, res, next) => {
    upload(req, res, (error) => {
      if (error) return next(error);
      try {
        validateUploadedFiles(req);
        const payload = parseContentPayload(req);
        const type = payload.type;
        if (!CONTENT_TABLES[type]) throw apiError(400, "INVALID_CONTENT_TYPE", "Unsupported content type.");
        const status = payload.status || "draft";
        if (!["draft", "published"].includes(status)) throw apiError(400, "INVALID_STATUS", "Unsupported content status.");
        if (type === "siteContent" && (!payload.key || db.prepare("SELECT 1 FROM content_items WHERE type = 'siteContent' AND json_extract(payload_json, '$.key') = ?").get(payload.key))) {
          throw apiError(409, "DUPLICATE_SITE_CONTENT", "A website content entry with this key already exists.");
        }
        const contentId = id();
        const row = saveContent(type, contentId, status, req.user.id, payload, null);
        audit(req.user, "content.create", type, contentId, { status });
        res.status(201).json({ item: contentItem(row) });
      } catch (saveError) {
        next(saveError);
      }
    });
  });

  app.put("/api/content/:id", authenticate, roles("admin", "ceo"), (req, res, next) => {
    upload(req, res, (error) => {
      if (error) return next(error);
      try {
        validateUploadedFiles(req);
        const current = db.prepare("SELECT * FROM content_items WHERE id = ?").get(req.params.id);
        if (!current) throw apiError(404, "CONTENT_NOT_FOUND", "Content not found.");
        const payload = { ...JSON.parse(current.payload_json), ...parseContentPayload(req) };
        const type = String(req.query.type || payload.type || current.type);
        if (!CONTENT_TABLES[type]) throw apiError(400, "INVALID_CONTENT_TYPE", "Unsupported content type.");
        payload.type = type;
        const status = payload.status || current.status;
        if (!["draft", "published"].includes(status)) throw apiError(400, "INVALID_STATUS", "Unsupported content status.");
        if (type === "siteContent" && db.prepare("SELECT 1 FROM content_items WHERE id != ? AND type = 'siteContent' AND json_extract(payload_json, '$.key') = ?").get(current.id, payload.key)) {
          throw apiError(409, "DUPLICATE_SITE_CONTENT", "A website content entry with this key already exists.");
        }
        const row = saveContent(type, current.id, status, req.user.id, payload, current.created_at);
        const previousPayload = JSON.parse(current.payload_json);
        const retainedFiles = new Set([payload.imagePath, payload.videoPath, payload.pdfPath]);
        for (const filename of [previousPayload.imagePath, previousPayload.videoPath, previousPayload.pdfPath]) {
          if (!retainedFiles.has(filename)) removeUpload(filename);
        }
        audit(req.user, "content.update", type, current.id, { status });
        res.json({ item: contentItem(row) });
      } catch (saveError) {
        next(saveError);
      }
    });
  });

  app.delete("/api/content/:id", authenticate, roles("admin", "ceo"), (req, res) => {
    const current = db.prepare("SELECT * FROM content_items WHERE id = ?").get(req.params.id);
    if (!current) throw apiError(404, "CONTENT_NOT_FOUND", "Content not found.");
    if (req.query.type && req.query.type !== current.type) throw apiError(400, "CONTENT_TYPE_MISMATCH", "Content type does not match this record.");
    db.prepare("DELETE FROM content_items WHERE id = ?").run(current.id);
    const payload = JSON.parse(current.payload_json);
    for (const filename of [payload.imagePath, payload.videoPath, payload.pdfPath]) removeUpload(filename);
    audit(req.user, "content.delete", current.type, current.id);
    res.json({ success: true });
  });

  app.get("/api/payments", authenticate, (req, res) => {
    if (req.user.role === "ceo") throw apiError(403, "FORBIDDEN", "Payment records are restricted to administrators and account owners.");
    const rows = req.user.role === "customer"
      ? db.prepare("SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id)
      : db.prepare("SELECT * FROM payments ORDER BY created_at DESC").all();
    res.json({ payments: rows.map((row) => ({
      id: row.id, userId: row.user_id, amount: row.amount, currency: row.currency, status: row.status,
      method: row.method, reference: row.reference, description: row.description,
      metadata: JSON.parse(row.metadata_json), createdAt: row.created_at, updatedAt: row.updated_at,
    })) });
  });

  app.post("/api/payments", authenticate, roles("admin"), (req, res) => {
    const body = req.body || {};
    const userId = req.user.role === "customer" ? req.user.id : String(body.userId || "");
    const amount = Number(body.amount);
    if (!userId || !Number.isFinite(amount) || amount < 0 || !db.prepare("SELECT 1 FROM users WHERE id = ?").get(userId)) {
      throw apiError(400, "INVALID_PAYMENT", "A valid user and non-negative amount are required.");
    }
    const paymentId = id();
    const timestamp = now();
    db.prepare(`INSERT INTO payments(id, user_id, amount, currency, status, method, reference, description, metadata_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)`).run(paymentId, userId, amount, String(body.currency || "USD").slice(0, 8), String(body.method || "").slice(0, 80), String(body.reference || "").slice(0, 150), String(body.description || "").slice(0, 500), JSON.stringify(body.metadata || {}), timestamp, timestamp);
    const payment = db.prepare("SELECT * FROM payments WHERE id = ?").get(paymentId);
    audit(req.user, "payment.create", "payment", paymentId, { userId, targetRole: db.prepare("SELECT role FROM users WHERE id = ?").get(userId).role });
    res.status(201).json({ payment: { id: payment.id, userId: payment.user_id, amount: payment.amount, currency: payment.currency, status: payment.status, method: payment.method, reference: payment.reference, description: payment.description, metadata: JSON.parse(payment.metadata_json), createdAt: payment.created_at, updatedAt: payment.updated_at } });
  });

  function patchPayment(req, res) {
    const current = db.prepare("SELECT * FROM payments WHERE id = ?").get(req.params.id);
    if (!current) throw apiError(404, "PAYMENT_NOT_FOUND", "Payment not found.");
    const status = req.body.status === undefined ? current.status : String(req.body.status);
    if (!["pending", "paid", "failed", "refunded"].includes(status)) throw apiError(400, "INVALID_PAYMENT_STATUS", "Unsupported payment status.");
    db.prepare("UPDATE payments SET status = ?, updated_at = ? WHERE id = ?").run(status, now(), current.id);
    audit(req.user, "payment.update", "payment", current.id, { status });
    res.json({ payment: { ...current, status, updatedAt: now(), userId: current.user_id, metadata: JSON.parse(current.metadata_json) } });
  }

  app.patch("/api/payments", authenticate, roles("admin"), (req, res) => {
    const paymentId = req.body.id || req.body.paymentId;
    if (!paymentId) throw apiError(400, "PAYMENT_ID_REQUIRED", "Provide a payment id to update.");
    req.params.id = String(paymentId);
    patchPayment(req, res);
  });
  app.patch("/api/payments/:id", authenticate, roles("admin"), patchPayment);

  app.get("/api/audit-logs", authenticate, roles("admin", "ceo"), (req, res) => {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 50, 1), 200);
    const rows = req.user.role === "admin"
      ? db.prepare(`SELECT a.*, u.name AS actor_name, u.email AS actor_email
        FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_uid ORDER BY a.created_at DESC LIMIT ?`).all(limit)
      : db.prepare(`SELECT a.*, u.name AS actor_name, u.email AS actor_email
        FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_uid
        WHERE a.actor_role = 'customer' OR json_extract(a.details_json, '$.targetRole') = 'customer'
        ORDER BY a.created_at DESC LIMIT ?`).all(limit);
    res.json({ logs: rows.map((row) => ({
      id: row.id, actorUid: row.actor_uid, actorName: row.actor_name, actorEmail: row.actor_email,
      actorRole: row.actor_role, action: row.action, entityType: row.entity_type, entityId: row.entity_id,
      details: JSON.parse(row.details_json), createdAt: row.created_at,
    })) });
  });

  app.use((err, _req, res, _next) => {
    const files = _req.files ? Object.values(_req.files).flat() : [];
    for (const file of files) if (file.path && fs.existsSync(file.path)) fs.rmSync(file.path, { force: true });
    if (err instanceof multer.MulterError) {
      const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return res.status(status).json({ error: err.code === "LIMIT_FILE_SIZE" ? "Uploaded file is too large." : "Invalid multipart upload.", code: err.code });
    }
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? "An unexpected server error occurred." : err.message, code: err.code || "INTERNAL_ERROR" });
  });

  app.locals.db = db;
  app.locals.uploadDir = uploadDir;
  return app;
}

module.exports = { createApp, apiError, cleanUser };
