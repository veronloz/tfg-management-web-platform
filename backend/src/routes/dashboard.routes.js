const express = require('express');
const router = express.Router();
const { verifyToken, verifyRole } = require('../middlewares/auth.middleware');
const { getDashboard } = require('../controllers/dashboard.controller');

router.use(verifyToken);

router.get('/', verifyRole('COORDINATOR'), getDashboard);

module.exports = router;
