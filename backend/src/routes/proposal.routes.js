const express = require('express');
const router = express.Router();
const { verifyToken, verifyRole } = require('../middlewares/auth.middleware');
const {
  createProposal,
  getAllProposals,
  getProposalById,
  deleteProposal,
  validateProposal,
  updateProposal,
  getAvailableForTutoring,
  getAvailableForSelection,
  tutorProposal,
  getMyProposalsWithSelections,
  assignStudent,
} = require('../controllers/proposal.controller');

// All routes require authentication
router.use(verifyToken);

router.post('/', verifyRole('STUDENT', 'PROFESSOR', 'COORDINATOR'), createProposal);
router.get('/', getAllProposals);
router.get('/available-for-tutoring', verifyRole('PROFESSOR'), getAvailableForTutoring);
router.get('/available-for-selection', verifyRole('STUDENT'), getAvailableForSelection);
router.get('/mine-with-selections', verifyRole('PROFESSOR', 'COORDINATOR'), getMyProposalsWithSelections);
router.get('/:id', getProposalById);
router.delete('/:id', deleteProposal);
router.patch('/:id', verifyRole('STUDENT'), updateProposal);
router.patch('/:id/validate', verifyRole('COORDINATOR'), validateProposal);
router.patch('/:id/tutor', verifyRole('PROFESSOR', 'COORDINATOR'), tutorProposal);
router.patch('/:id/assign-student', verifyRole('PROFESSOR', 'COORDINATOR'), assignStudent);

module.exports = router;