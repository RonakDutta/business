const router = require("express").Router();
const pool = require("../db");
const validId = require("../middleware/validId");
const authorization = require("../middleware/authorization");

router.param("id", validId);

// Members can delete their own comment. Organisers can delete any.
router.delete("/:id", authorization, async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM comments WHERE id = $1 AND (user_id = $2 OR $3) RETURNING id",
      [req.params.id, req.user.id, req.user.role === "admin"],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Comment not found." });
    }

    res.status(204).end();
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Something went wrong." });
  }
});

module.exports = router;
