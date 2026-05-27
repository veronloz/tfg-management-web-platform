const express = require('express');
const router = express.Router();
const { verifyToken, verifyRole } = require('../middlewares/auth.middleware');
const { getDashboard, getRegisteredStudents, getRegisteredProfessors, updateProfessorMentions, getMentions } = require('../controllers/dashboard.controller');
const { exportAssignments } = require('../controllers/export.controller')

router.use(verifyToken);

router.get('/', verifyRole('COORDINATOR'), getDashboard);
router.get('/students', verifyRole('COORDINATOR'), getRegisteredStudents);
router.get('/professors', verifyRole('COORDINATOR'), getRegisteredProfessors);
router.get('/mentions', verifyRole('COORDINATOR'), getMentions);
router.put('/professors/:id/mentions', verifyRole('COORDINATOR'), updateProfessorMentions);
router.get('/export', verifyRole('COORDINATOR'), exportAssignments);

module.exports = router;
