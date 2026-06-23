const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const submitSelection = async (req, res) => {
  const MAX_SELECTIONS = 6;

  const student = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { assignedProposalId: true, committed: true },
  });
  if (student?.assignedProposalId) {
    return res
      .status(403)
      .json({ error: "Ja tens un TFG assignat" });
  }
  if (student?.committed) {
    return res
      .status(403)
      .json({ error: "La teva selecció ja és definitiva" });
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
    const [selections, student] = await Promise.all([
      prisma.tfgSelection.findMany({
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
      }),
      prisma.user.findUnique({
        where: { id: req.user.id },
        select: {
          committed: true,
          assignedProposal: {
            include: {
              mention: true,
              tutor: { select: { id: true, firstName: true, lastName: true } },
              creator: { select: { id: true, firstName: true, lastName: true } },
            },
          },
        },
      }),
    ]);
    res.json({
      committed: student?.committed ?? false,
      selections,
      assignedProposal: student?.assignedProposal ?? null,
    });
  } catch (error) {
    console.error("Get my selections error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const commitSelections = async (req, res) => {
  try {
    const student = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { committed: true },
    });
    if (student?.committed) {
      return res.status(400).json({ error: "La teva selecció ja és definitiva" });
    }

    const count = await prisma.tfgSelection.count({
      where: { studentId: req.user.id },
    });
    if (count === 0) {
      return res
        .status(400)
        .json({ error: "Has de seleccionar almenys una proposta abans de gravar" });
    }

    await prisma.user.update({
      where: { id: req.user.id },
      data: { committed: true },
    });
    res.json({ committed: true });
  } catch (error) {
    console.error("Commit selections error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const removeSelection = async (req, res) => {
  const selectionId = parseInt(req.params.id, 10);
  if (Number.isNaN(selectionId)) {
    return res.status(400).json({ error: "Identificador no vàlid" });
  }

  try {
    const student = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { committed: true },
    });
    if (student?.committed) {
      return res.status(403).json({
        error: "No pots eliminar propostes: la teva selecció ja és definitiva",
      });
    }

    const selection = await prisma.tfgSelection.findUnique({
      where: { id: selectionId },
    });
    if (!selection || selection.studentId !== req.user.id) {
      return res.status(404).json({ error: "Selecció no trobada" });
    }

    await prisma.$transaction(async (tx) => {
      await tx.tfgSelection.delete({ where: { id: selectionId } });

      const toShift = await tx.tfgSelection.findMany({
        where: {
          studentId: req.user.id,
          priority: { gt: selection.priority },
        },
        orderBy: { priority: "asc" },
      });

      for (const s of toShift) {
        await tx.tfgSelection.update({
          where: { id: s.id },
          data: { priority: s.priority - 1 },
        });
      }
    });

    res.status(204).end();
  } catch (error) {
    console.error("Remove selection error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const reorderSelections = async (req, res) => {
  const { order } = req.body;

  if (!Array.isArray(order) || order.some((id) => !Number.isInteger(id))) {
    return res.status(400).json({ error: "Ordre invàlid" });
  }

  try {
    const student = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { committed: true },
    });
    if (student?.committed) {
      return res.status(403).json({
        error: "No pots reordenar: la teva selecció ja és definitiva",
      });
    }

    const current = await prisma.tfgSelection.findMany({
      where: { studentId: req.user.id },
      select: { id: true },
    });

    const currentIds = new Set(current.map((s) => s.id));
    const orderSet = new Set(order);
    if (
      order.length !== current.length ||
      orderSet.size !== order.length ||
      order.some((id) => !currentIds.has(id))
    ) {
      return res.status(400).json({ error: "Ordre invàlid" });
    }

    await prisma.$transaction(async (tx) => {
      for (let i = 0; i < order.length; i++) {
        await tx.tfgSelection.update({
          where: { id: order[i] },
          data: { priority: -(i + 1) },
        });
      }
      for (let i = 0; i < order.length; i++) {
        await tx.tfgSelection.update({
          where: { id: order[i] },
          data: { priority: i + 1 },
        });
      }
    });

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
    res.json({ committed: false, selections });
  } catch (error) {
    console.error("Reorder selections error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { submitSelection, getMySelections, removeSelection, commitSelections, reorderSelections };
