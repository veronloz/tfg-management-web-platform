const express = require('express');
const router = express.Router();
const { register, login, getAllMentions } = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// Public routes
router.post('/register', register);
router.post('/login', login);
router.get('/all-mentions', getAllMentions)

// Protected test route
router.get('/me', verifyToken, (req, res) => {
  res.json({ message: 'Authenticated', user: req.user });
});

module.exports = router;