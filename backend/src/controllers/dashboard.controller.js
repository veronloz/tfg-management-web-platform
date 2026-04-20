const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/dashboard
const getDashboard = async (req, res) => {
  try {
    const [pendingProposals, withoutTutorProposals, registeredStudents] = await Promise.all([
      prisma.proposal.count({ where: { status: 'PENDING_VALIDATION' } }),
      prisma.proposal.count({ where: { status: 'WITHOUT_TUTOR' } }),
      prisma.user.count({ where: { role: 'STUDENT' } })
    ]);

    res.json({ pendingProposals, withoutTutorProposals, registeredStudents });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getDashboard };
