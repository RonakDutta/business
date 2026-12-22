const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const pg = require("pg");

pg.types.setTypeParser(1082, (value) => value);

const connectionString = process.env.DATABASE_URL || "";

// Neon needs SSL. A database on your own computer usually doesn't have it.
const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(connectionString);

const pool = new pg.Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
});

// Neon closes idle connections. Without this listener that would crash the server.
pool.on("error", (err) => {
  console.error("Database connection dropped:", err.message);
});

module.exports = pool;
