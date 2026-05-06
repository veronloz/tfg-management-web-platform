const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/dashboard
const getDashboard = async (req, res) => {
  try {
    const [pendingProposals, withoutTutorProposals, registeredStudents, registeredTeachers] = await Promise.all([
      prisma.proposal.count({ where: { status: 'PENDING_VALIDATION' } }),
      prisma.proposal.count({ where: { status: 'WITHOUT_TUTOR' } }),
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'PROFESSOR' } })
    ]);

    res.json({ pendingProposals, withoutTutorProposals, registeredStudents, registeredTeachers });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/dashboard/students
const getRegisteredStudents = async (req, res) => {
  try {
    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        niu: true,
        mention: { select: { id: true, name: true } },
        assignedProposal: { select: { id: true, title: true } }
      }
    });

    res.json(students);
  } catch (error) {
    console.error('Get registered students error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getDashboard, getRegisteredStudents };
