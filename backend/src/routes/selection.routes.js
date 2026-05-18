const express = require("express");
const router = express.Router();
const { verifyToken, verifyRole } = require("../middlewares/auth.middleware");
const { submitSelection, getMySelections, removeSelection, commitSelections, reorderSelections } = require("../controllers/selection.controller");

// Routes require authentication
router.use(verifyToken);

router.get("/mine", verifyRole('STUDENT'), getMySelections);
router.post("/", verifyRole('STUDENT'), submitSelection);
router.post("/commit", verifyRole('STUDENT'), commitSelections);
router.patch("/reorder", verifyRole('STUDENT'), reorderSelections);
router.delete("/:id", verifyRole('STUDENT'), removeSelection);

module.exports = router;
