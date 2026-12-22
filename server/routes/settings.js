const router = require("express").Router();
const pool = require("../db");
const authorization = require("../middleware/authorization");
const admin = require("../middleware/admin");
const { topUpSchedule } = require("../utils/scheduler");

const UPI_PATTERN = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/;

function formatSettings(row) {
  return {
    autoSchedule: row.auto_schedule,
    editionsAhead: row.editions_ahead,
    defaultFee: row.default_fee,
    upiId: row.upi_id,
    upiName: row.upi_name,
    filmUrl: row.film_url,
  };
}

router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM settings WHERE id = 1");

    res.json({ settings: formatSettings(result.rows[0]) });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.patch("/", authorization, admin, async (req, res) => {
  try {
    const existing = await pool.query("SELECT * FROM settings WHERE id = 1");
    const settings = { ...formatSettings(existing.rows[0]), ...req.body };

    const editionsAhead = Number(settings.editionsAhead);
    const defaultFee = Number(settings.defaultFee);
    const upiId = (settings.upiId || "").trim();
    const upiName = (settings.upiName || "").trim();
    const filmUrl = (settings.filmUrl || "").trim();

    if (!Number.isInteger(editionsAhead) || editionsAhead < 1 || editionsAhead > 12) {
      return res.status(400).json({ error: "Keep between 1 and 12 meetups on the calendar." });
    }

    if (!Number.isInteger(defaultFee) || defaultFee < 0) {
      return res.status(400).json({ error: "The entry fee has to be a whole number." });
    }

    if (upiId && !UPI_PATTERN.test(upiId)) {
      return res.status(400).json({ error: "That UPI ID doesn't look right. It should be like name@bank." });
    }

    if (filmUrl && !filmUrl.startsWith("https://")) {
      return res.status(400).json({ error: "The film link has to start with https://" });
    }

    const result = await pool.query(
      `UPDATE settings SET
         auto_schedule = $1, editions_ahead = $2, default_fee = $3,
         upi_id = $4, upi_name = $5, film_url = $6, updated_at = now()
       WHERE id = 1
       RETURNING *`,
      [
        settings.autoSchedule === true,
        editionsAhead,
        defaultFee,
        upiId || null,
        upiName || null,
        filmUrl || null,
      ],
    );

    await topUpSchedule();

    res.json({ settings: formatSettings(result.rows[0]) });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Something went wrong." });
  }
});

module.exports = router;
