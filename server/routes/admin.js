const router = require("express").Router();
const pool = require("../db");
const authorization = require("../middleware/authorization");
const admin = require("../middleware/admin");

router.use(authorization, admin);

// The numbers on the console's front page.
router.get("/overview", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         (SELECT count(*) FROM users)::int AS members,
         (SELECT count(*) FROM users WHERE created_at > now() - interval '30 days')::int
           AS new_members,
         (SELECT count(*) FROM payments WHERE status = 'pending')::int AS pending_payments,
         (SELECT COALESCE(sum(amount), 0) FROM payments WHERE status = 'verified')::int
           AS verified_amount,
         (SELECT count(*) FROM contact_messages WHERE NOT handled)::int AS open_messages,
         (SELECT count(*) FROM subscribers)::int AS subscribers`,
    );

    const row = result.rows[0];

    res.json({
      overview: {
        members: row.members,
        newMembers: row.new_members,
        pendingPayments: row.pending_payments,
        verifiedAmount: row.verified_amount,
        openMessages: row.open_messages,
        subscribers: row.subscribers,
      },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.get("/members", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.created_at,
              count(r.id)::int AS rsvp_count,
              max(e.event_date) AS last_event
       FROM users u
       LEFT JOIN rsvps r ON r.user_id = u.id AND r.status = 'going'
       LEFT JOIN events e ON e.id = r.event_id
       GROUP BY u.id
       ORDER BY u.created_at DESC`,
    );

    res.json({ members: result.rows });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Something went wrong." });
  }
});

module.exports = router;
