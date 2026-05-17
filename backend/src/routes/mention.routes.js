const express = require("express");
const router = express.Router();
const { verifyToken, verifyRole } = require("../middlewares/auth.middleware");
const { assignProfessorMentions } = require("../controllers/mention.controller");

// Routes require authentication
router.use(verifyToken);

router.patch("/:id/mentions", verifyRole('COORDINATOR'), assignProfessorMentions);

module.exports = router;
