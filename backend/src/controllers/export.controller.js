const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// GET /api/export
const exportAssignments = async (req, res) => {
  try {
    const finalProposals = await prisma.proposal.findMany({
      where: { assignedStudents: { some: {} } },
      select: {
        id: true,
        title: true,
        mention: { select: { name: true } },
        tutor: { select: { firstName: true, lastName: true } },
        assignedStudents: { select: { firstName: true, lastName: true } },
      },
    });

    res.json({ finalProposals });
  } catch (error) {
    console.error("Export document error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { exportAssignments };
