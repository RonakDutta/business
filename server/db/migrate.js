const pool = require("../db");
const ensureSchema = require("./ensureSchema");

async function migrate() {
  try {
    await ensureSchema();
    console.log("Tables are ready.");
  } catch (err) {
    console.error("Migration failed:", err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

migrate();
