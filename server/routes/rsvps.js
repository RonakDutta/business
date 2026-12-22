const router = require("express").Router();
const pool = require("../db");
const authorization = require("../middleware/authorization");

router.get("/me", authorization, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT e.event_date, r.status, r.payment_ref, r.created_at,
              (SELECT p.status FROM payments p
               WHERE p.user_id = r.user_id AND p.event_id = r.event_id
               ORDER BY p.created_at DESC LIMIT 1) AS payment_status
       FROM rsvps r
       JOIN events e ON e.id = r.event_id
       WHERE r.user_id = $1 AND r.status = 'going'
       ORDER BY e.event_date DESC`,
      [req.user.id],
    );

    // Meetups they have already sent a payment for. Someone who gave up their
    // seat can take it back without paying again.
    const paid = await pool.query(
      `SELECT DISTINCT e.event_date
       FROM payments p
       JOIN events e ON e.id = p.event_id
       WHERE p.user_id = $1 AND p.status <> 'rejected'`,
      [req.user.id],
    );

    res.json({
      rsvps: result.rows,
      paidDates: paid.rows.map((row) => row.event_date),
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Something went wrong." });
  }
});

module.exports = router;
