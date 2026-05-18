const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/dashboard
const getDashboard = async (req, res) => {
  try {
    const [pendingProposals, withoutTutorProposals, registeredStudents, registeredProfessors] = await Promise.all([
      prisma.proposal.count({ where: { status: 'PENDING' } }),
      prisma.proposal.count({ where: { status: 'OPEN_FOR_TUTORING' } }),
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'PROFESSOR' } })
    ]);

    res.json({ pendingProposals, withoutTutorProposals, registeredStudents, registeredProfessors });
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
        assignedProposal: { select: { id: true, title: true, status: true } }
      }
    });

    res.json(students);
  } catch (error) {
    console.error('Get registered students error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/dashboard/professors
const getRegisteredProfessors = async (req, res) => {
  try {
    const professors = await prisma.user.findMany({
      where: { role: 'PROFESSOR' },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        niu: true,
        professorMentions: {
          select: { mention: { select: { id: true, name: true } } }
        },
        _count: { select: { createdProposals: true } },
        tutoredProposals: {
          select: {
            status: true,
            _count: { select: { assignedStudents: true, selections: true } }
          }
        }
      }
    });

    const result = professors.map((p) => {
      const assignedStudentsCount = p.tutoredProposals.reduce(
        (sum, prop) => sum + prop._count.assignedStudents, 0
      );
      const openForInscriptionSelectionsCount = p.tutoredProposals
        .filter((prop) => prop.status === 'OPEN_FOR_INSCRIPTION')
        .reduce((sum, prop) => sum + prop._count.selections, 0);

      return {
        id: p.id,
        firstName: p.firstName,
        lastName: p.lastName,
        email: p.email,
        mentions: p.professorMentions.map((pm) => pm.mention),
        createdProposalsCount: p._count.createdProposals,
        assignedStudentsCount,
        openForInscriptionSelectionsCount,
      };
    });

    res.json(result);
  } catch (error) {
    console.error('Get registered professors error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /api/dashboard/mentions
const getMentions = async (req, res) => {
  try {
    const mentions = await prisma.mention.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true }
    });

    res.json(mentions);
  } catch (error) {
    console.error('Get mentions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /api/dashboard/professors/:id/mentions
const updateProfessorMentions = async (req, res) => {
  const professorId = parseInt(req.params.id);
  const { mentionIds } = req.body;

  if (!Array.isArray(mentionIds)) {
    return res.status(400).json({ error: 'mentionIds must be an array' });
  }

  try {
    await prisma.professorMention.deleteMany({ where: { professorId } });

    if (mentionIds.length > 0) {
      await prisma.professorMention.createMany({
        data: mentionIds.map((mentionId) => ({ professorId, mentionId }))
      });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Update professor mentions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getDashboard, getRegisteredStudents, getRegisteredProfessors, getMentions, updateProfessorMentions };
