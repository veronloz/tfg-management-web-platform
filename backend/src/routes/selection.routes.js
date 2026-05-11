const express = require("express");
const router = express.Router();
const { verifyToken, verifyRole } = require("../middlewares/auth.middleware");
const { submitSelection } = require("../controllers/selection.controller");

// Routes require authentication
router.use(verifyToken);

router.post("/", verifyRole('STUDENT'), submitSelection);

module.exports = router;
