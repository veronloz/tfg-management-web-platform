const express = require('express');
const router = express.Router();
const { verifyToken, verifyRole } = require('../middlewares/auth.middleware');
const { getDashboard, getRegisteredStudents } = require('../controllers/dashboard.controller');

router.use(verifyToken);

router.get('/', verifyRole('COORDINATOR'), getDashboard);
router.get('/students', verifyRole('COORDINATOR'), getRegisteredStudents);

module.exports = router;
