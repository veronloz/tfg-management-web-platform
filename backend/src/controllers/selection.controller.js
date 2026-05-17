const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const submitSelection = async (req, res) => {
  const MAX_SELECTIONS = 6;

  const student = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { assignedProposalId: true },
  });
  if (student?.assignedProposalId) {
    return res
      .status(403)
      .json({ error: "Ja tens un TFG assignat" });
  }

  const hasCreatedProposal = await prisma.proposal.findFirst({
    where: { creatorId: req.user.id },
  });
  if (hasCreatedProposal) {
    return res
      .status(403)
      .json({ error: "No pots escollir propostes si en tens una creada" });
  }

  const existingSelections = await prisma.tfgSelection.count({
    where: { studentId: req.user.id },
  });
  if (existingSelections >= MAX_SELECTIONS) {
    return res
      .status(403)
      .json({ error: "Només pots tenir 6 propostes escullides" });
  }

  const { proposalId, motivation } = req.body;

  // Porposal exist
  const proposal = await prisma.proposal.findUnique({
    where: {
      id: proposalId,
    },
  });

  if (!proposal) {
    return res.status(404).json({ error: "Proposta no trobada" });
  }

  // Proposal is not already selected
  const existingSelection = await prisma.tfgSelection.findFirst({
    where: {
      proposalId: proposalId,
      studentId: req.user.id,
    },
  });

  if (existingSelection) {
    return res
      .status(400)
      .json({ error: "Ja has seleccionat aquesta proposta" });
  }

  // Proposal exists and has the right status
  if (proposal.status !== "OPEN_FOR_INSCRIPTION") {
    return res.status(400).json({
      error: "Aquesta proposta no està disponible per a ser seleccionada",
    });
  }

  // Proposal exists and has available slots
  if (proposal.maxSlots == proposal.assignedSlots) {
    return res
      .status(400)
      .json({ error: "Aquesta proposta no té places disponibles" });
  }

  // Add proposal to selection
  try {
    const selection = await prisma.tfgSelection.create({
      data: {
        studentId: req.user.id,
        proposalId: proposal.id,
        priority: existingSelections + 1,
        motivation,
      },
    });
    res.status(201).json(selection);
  } catch (error) {
    console.error("Create selection error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const getMySelections = async (req, res) => {
  try {
    const selections = await prisma.tfgSelection.findMany({
      where: { studentId: req.user.id },
      orderBy: { priority: "asc" },
      include: {
        proposal: {
          include: {
            mention: true,
            tutor: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    });
    res.json(selections);
  } catch (error) {
    console.error("Get my selections error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { submitSelection, getMySelections };
