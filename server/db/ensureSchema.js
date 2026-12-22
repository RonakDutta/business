const fs = require("fs");
const path = require("path");
const pool = require("../db");

// Every statement in schema.sql is safe to run again, so the server runs it on
// start. That way a deploy never breaks because someone forgot to migrate.
async function ensureSchema() {
  const sql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  await pool.query(sql);
}

module.exports = ensureSchema;
