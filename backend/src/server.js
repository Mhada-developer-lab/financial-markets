require("dotenv").config({ path: process.env.DOTENV_CONFIG_PATH || undefined });
const path = require("node:path");
const { createDatabase } = require("./db");
const { createApp } = require("./app");

const port = Number(process.env.PORT || 4000);
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error("Set JWT_SECRET to a random value of at least 32 characters before starting the API.");
}

const databasePath = process.env.SQLITE_PATH || path.join(__dirname, "..", "data.sqlite");
const db = createDatabase(databasePath);
const app = createApp({ db, jwtSecret });
const server = app.listen(port, () => console.log(`FM Wealth Gain API listening on port ${port}`));

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
