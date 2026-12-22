const router = require("express").Router();
const pool = require("../db");
const validId = require("../middleware/validId");
const authorization = require("../middleware/authorization");
const admin = require("../middleware/admin");
const upload = require("../middleware/upload");
const { uploadImage } = require("../utils/cloudinary");
const { isPastEvent } = require("../utils/dates");
const { formLimit } = require("../middleware/rateLimit");

router.param("id", validId);

router.post("/", authorization, formLimit, upload.single("proof"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Attach your payment screenshot." });
    }

    const { eventId, payerName, payerEmail, paymentRef } = req.body;

    const event = await pool.query(
      "SELECT event_date, entry_fee, cancelled FROM events WHERE id = $1",
      [eventId],
    );

    if (event.rows.length === 0) {
      return res.status(404).json({ error: "Event not found." });
    }

    if (event.rows[0].cancelled || isPastEvent(event.rows[0].event_date)) {
      return res.status(409).json({ error: "This meetup isn't taking RSVPs any more." });
    }

    const image = await uploadImage(req.file.buffer, "payments");

    const result = await pool.query(
      `INSERT INTO payments
         (event_id, user_id, payer_name, payer_email, payment_ref, amount, proof_url, proof_public_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, status, created_at`,
      [
        eventId,
        req.user.id,
        payerName || null,
        payerEmail || null,
        paymentRef || null,
        event.rows[0].entry_fee,
        image.url,
        image.publicId,
      ],
    );

    res.status(201).json({ payment: result.rows[0] });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }

    console.error(err.message);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.get("/", authorization, admin, async (req, res) => {
  try {
    const status = req.query.status || null;

    const result = await pool.query(
      `SELECT p.id, p.payment_ref, p.amount, p.proof_url, p.status, p.created_at,
              COALESCE(u.name, p.payer_name) AS name,
              COALESCE(u.email, p.payer_email) AS email,
              e.event_date, e.title
       FROM payments p
       LEFT JOIN users u ON u.id = p.user_id
       LEFT JOIN events e ON e.id = p.event_id
       WHERE $1::text IS NULL OR p.status = $1
       ORDER BY p.created_at DESC`,
      [status],
    );

    res.json({ payments: result.rows });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.patch("/:id", authorization, admin, async (req, res) => {
  try {
    const status = req.body.status;

    if (!["pending", "verified", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Status must be pending, verified or rejected." });
    }

    const result = await pool.query(
      "UPDATE payments SET status = $2 WHERE id = $1 RETURNING id, status",
      [req.params.id, status],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Payment not found." });
    }

    res.json({ payment: result.rows[0] });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Something went wrong." });
  }
});

module.exports = router;
