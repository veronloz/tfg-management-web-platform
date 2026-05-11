const express = require("express");
const router = express.Router();
const { verifyToken, verifyRole } = require("../middlewares/auth.middleware");
const { submitSelection, getMySelections } = require("../controllers/selection.controller");

// Routes require authentication
router.use(verifyToken);

router.get("/mine", verifyRole('STUDENT'), getMySelections);
router.post("/", verifyRole('STUDENT'), submitSelection);

module.exports = router;
