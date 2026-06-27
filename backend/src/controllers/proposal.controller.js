const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// This will be incremental instead of random
const generateOfferCode = () => Math.floor(10000 + Math.random() * 90000);

// POST /api/proposals
const createProposal = async (req, res) => {
  try {
    const {
      title,
      description,
      mentionId,
      maxSlots,
      academicYear,
      isGroup,
      isPaid,
      offerOrigin,
      callPeriod,
      period,
      offerPeriod,
      subjectType,
      department,
      institution,
      requiredKnowledge,
    } = req.body;

    // Validate required fields
    if (!title || !description || !mentionId || !academicYear) {
      return res.status(400).json({
        error: "Title, description, mentionId and academicYear are required",
      });
    }

    // Determine status and tutor based on role
    // - STUDENT: proposal awaits coordinator validation, no tutor yet
    // - PROFESSOR/COORDINATOR: creator becomes tutor immediately, proposal goes live
    const isStudent = req.user.role === "STUDENT";
    if (isStudent) {
      const existing = await prisma.proposal.findFirst({
        where: { creatorId: req.user.id },
      });
      if (existing) {
        return res
          .status(409)
          .json({ error: "Ya tienes una propuesta creada" });
      }
      const existingSelection = await prisma.tfgSelection.findFirst({
        where: { studentId: req.user.id },
      });
      if (existingSelection) {
        return res
          .status(409)
          .json({ error: "No puedes crear una propuesta si ya tienes selecciones" });
      }
    }
    const status = isStudent ? "PENDING" : "OPEN_FOR_INSCRIPTION";
    const tutorId = isStudent ? null : req.user.id;

    const MAX_ATTEMPTS = 10;
    let proposal;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      try {
        proposal = await prisma.proposal.create({
          data: {
            title,
            description,
            mentionId,
            maxSlots: maxSlots || 1,
            assignedSlots: isStudent ? 1 : 0,
            academicYear,
            isGroup: isGroup || false,
            isPaid: isPaid || false,
            status,
            tutorId,
            creatorId: req.user.id,
            offerCode: generateOfferCode(),
            offerOrigin,
            callPeriod,
            period,
            offerPeriod,
            subjectType,
            department,
            institution,
            requiredKnowledge,
            assignedStudents: isStudent
              ? { connect: [{ id: req.user.id }] }
              : undefined,
          },
          include: {
            mention: true,
            creator: { select: { id: true, firstName: true, lastName: true } },
            tutor: { select: { id: true, firstName: true, lastName: true } },
          },
        });
        break;
      } catch (err) {
        // P2002 = unique constraint violation; retry with a new code
        if (
          err.code === "P2002" &&
          err.meta?.target?.includes?.("offer_code")
        ) {
          continue;
        }
        throw err;
      }
    }

    if (!proposal) {
      return res
        .status(500)
        .json({ error: "Could not generate a unique offer code" });
    }

    res.status(201).json(proposal);
  } catch (error) {
    console.error("Create proposal error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/proposals
const getAllProposals = async (req, res) => {
  try {
    const { mentionId, status, creatorId, userId } = req.query;

    // Build filters dynamically
    const where = {};
    if (mentionId) where.mentionId = parseInt(mentionId);
    if (status) where.status = status;
    if (!status && !userId)
      where.status = { notIn: ["REJECTED", "PENDING", "TO_BE_CORRECTED"] }; // By default, hide non-validated proposals
    if (userId)
      where.OR = [
        { creatorId: parseInt(userId) },
        { tutorId: parseInt(userId) },
      ];
    if (creatorId) where.creatorId = parseInt(creatorId);

    const proposals = await prisma.proposal.findMany({
      where,
      include: {
        mention: true,
        creator: { select: { id: true, firstName: true, lastName: true } },
        tutor: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { id: "desc" },
    });

    res.json(proposals);
  } catch (error) {
    console.error("Get proposals error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/proposals/:id
const getProposalById = async (req, res) => {
  try {
    const { id } = req.params;

    const proposal = await prisma.proposal.findUnique({
      where: { id: parseInt(id) },
      include: {
        mention: true,
        creator: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        tutor: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });

    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }

    res.json(proposal);
  } catch (error) {
    console.error("Get proposal error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/proposals/:id
const deleteProposal = async (req, res) => {
  try {
    const { id } = req.params;

    const proposal = await prisma.proposal.findUnique({
      where: { id: parseInt(id) },
    });

    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }

    // Only the creator can delete their proposal
    if (proposal.creatorId !== req.user.id) {
      return res
        .status(403)
        .json({ error: "You can only delete your own proposals" });
    }

    // Cannot delete if any student is already assigned
    if (proposal.assignedSlots > 0) {
      return res
        .status(400)
        .json({ error: "Cannot delete a proposal with assigned students" });
    }

    await prisma.proposal.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: "Proposal deleted successfully" });
  } catch (error) {
    console.error("Delete proposal error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/proposals/:id/validate
const validateProposal = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, rejectionReason } = req.body;

    // Validate action
    if (
      !action ||
      !["accept", "reject", "request_correction"].includes(action)
    ) {
      return res
        .status(400)
        .json({
          error: 'Action must be "accept", "reject", or "request_correction"',
        });
    }

    const proposal = await prisma.proposal.findUnique({
      where: { id: parseInt(id) },
    });

    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }

    // Can only validate proposals that are pending
    if (proposal.status !== "PENDING") {
      return res
        .status(400)
        .json({ error: "Only pending proposals can be validated" });
    }

    // Rejection or correction requires a reason
    if (
      (action === "reject" || action === "request_correction") &&
      !rejectionReason
    ) {
      return res.status(400).json({ error: "Rejection reason is required" });
    }

    const statusMap = {
      accept: "OPEN_FOR_TUTORING",
      reject: "REJECTED",
      request_correction: "TO_BE_CORRECTED",
    };

    const updated = await prisma.proposal.update({
      where: { id: parseInt(id) },
      data: {
        status: statusMap[action],
        rejectionReason: action !== "accept" ? rejectionReason : null,
      },
      include: {
        mention: true,
        creator: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("Validate proposal error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/proposals/available-for-tutoring
// Returns OPEN_FOR_TUTORING proposals whose mention is one of the authenticated professor's mentions
const getAvailableForTutoring = async (req, res) => {
  try {
    const professorMentions = await prisma.professorMention.findMany({
      where: { professorId: req.user.id },
      select: { mentionId: true },
    });
    const mentionIds = professorMentions.map((pm) => pm.mentionId);

    if (mentionIds.length === 0) {
      return res.json([]);
    }

    const proposals = await prisma.proposal.findMany({
      where: {
        status: "OPEN_FOR_TUTORING",
        mentionId: { in: mentionIds },
      },
      include: {
        mention: true,
        creator: { select: { id: true, firstName: true, lastName: true } },
        tutor: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { id: "desc" },
    });

    res.json(proposals);
  } catch (error) {
    console.error("Get available for tutoring error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/proposals/available-for-selection
const getAvailableForSelection = async (req, res) => {
  try {
    const studentMention = await prisma.user.findUnique({
      where: {
        id: req.user.id,
      },
      select: {
        mentionId: true,
        assignedProposalId: true,
      },
    });

    if (!studentMention?.mentionId) {
      return res.json([]);
    }
    if (studentMention.assignedProposalId) {
      return res.json([]);
    }
    const hasCreatedProposal = await prisma.proposal.findFirst({
      where: { creatorId: req.user.id },
    });
    if (hasCreatedProposal) {
      return res.json([]);
    }

    const studentSelections = await prisma.tfgSelection.findMany({
      where: { studentId: req.user.id },
      select: { proposalId: true },
    });
    const selectedProposalIds = studentSelections.map((s) => s.proposalId);

    const studentMentionProposals = await prisma.proposal.findMany({
      where: {
        mentionId: studentMention.mentionId,
        status: { in: ["OPEN_FOR_INSCRIPTION"] },
        id: { notIn: selectedProposalIds },
      },
      include: {
        mention: true,
        creator: { select: { id: true, firstName: true, lastName: true } },
        tutor: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { id: "desc" },
    });

    const studentAvailableProposals = studentMentionProposals.filter(
      (p) => p.maxSlots > p.assignedSlots,
    );

    res.json(studentAvailableProposals);
  } catch (error) {
    console.error("Get available for selectino error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/proposals/:id/tutor
const tutorProposal = async (req, res) => {
  try {
    const { id } = req.params;
    const tutorId = req.user.id;

    const proposal = await prisma.proposal.findUnique({
      where: { id: parseInt(id) },
      include: { creator: { select: { id: true, role: true } } },
    });

    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }

    // Can only assign a tutor to proposals that are open for tutoring
    if (proposal.status !== "OPEN_FOR_TUTORING") {
      return res.status(400).json({
        error: "Only proposals without a tutor can be chosen to tutor",
      });
    }

    // A proposal created by a student is that student's own TFG: tutoring it
    // assigns it to its creator and closes it (it never opens for others to
    // inscribe). Any other proposal opens for student inscription.
    const isStudentProposal = proposal.creator?.role === "STUDENT";
    const newStatus = isStudentProposal ? "CLOSED" : "OPEN_FOR_INSCRIPTION";

    const updated = await prisma.proposal.update({
      where: { id: parseInt(id) },
      data: {
        tutorId: parseInt(tutorId),
        status: newStatus,
        // For a student proposal, make its creator the final assignee (sets
        // their assignedProposalId). Idempotent: in the live flow createProposal
        // already linked them.
        ...(isStudentProposal
          ? { assignedStudents: { connect: [{ id: proposal.creatorId }] } }
          : {}),
      },
      include: {
        mention: true,
        creator: { select: { id: true, firstName: true, lastName: true } },
        tutor: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("Assign tutor error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/proposals/mine-with-selections
// Returns the authenticated professor's proposals with their student candidates
const getMyProposalsWithSelections = async (req, res) => {
  try {
    const proposals = await prisma.proposal.findMany({
      where: {
        OR: [{ creatorId: req.user.id }, { tutorId: req.user.id }],
      },
      include: {
        mention: true,
        creator: { select: { id: true, firstName: true, lastName: true } },
        tutor: { select: { id: true, firstName: true, lastName: true } },
        selections: {
          where: { student: { committed: true } },
          include: {
            student: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                averageGrade: true,
              },
            },
          },
          orderBy: { priority: "asc" },
        },
        assignedStudents: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
      orderBy: { id: "desc" },
    });
    res.json(proposals);
  } catch (error) {
    console.error("Get my proposals with selections error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/proposals/:id/assign-student
const assignStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { studentId } = req.body;

    if (!studentId) {
      return res.status(400).json({ error: "studentId is required" });
    }

    const proposal = await prisma.proposal.findUnique({
      where: { id: parseInt(id) },
    });

    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }

    if (proposal.tutorId !== req.user.id) {
      return res
        .status(403)
        .json({ error: "Only the proposal tutor can assign students" });
    }

    if (proposal.status !== "OPEN_FOR_INSCRIPTION") {
      return res
        .status(400)
        .json({ error: "Proposal is not open for student assignment" });
    }

    if (proposal.assignedSlots >= proposal.maxSlots) {
      return res.status(400).json({ error: "No available slots" });
    }

    const selection = await prisma.tfgSelection.findFirst({
      where: { proposalId: parseInt(id), studentId: parseInt(studentId) },
    });

    if (!selection) {
      return res
        .status(400)
        .json({ error: "Student has not selected this proposal" });
    }

    const student = await prisma.user.findUnique({
      where: { id: parseInt(studentId) },
    });

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    if (student.assignedProposalId) {
      return res
        .status(400)
        .json({ error: "Student already has an assigned proposal" });
    }

    const newAssignedSlots = proposal.assignedSlots + 1;
    const newStatus =
      newAssignedSlots >= proposal.maxSlots ? "CLOSED" : "OPEN_FOR_INSCRIPTION";

    await prisma.$transaction([
      prisma.tfgSelection.deleteMany({
        where: { studentId: parseInt(studentId) },
      }),
      prisma.user.update({
        where: { id: parseInt(studentId) },
        data: { assignedProposalId: parseInt(id) },
      }),
      prisma.proposal.update({
        where: { id: parseInt(id) },
        data: { assignedSlots: newAssignedSlots, status: newStatus },
      }),
    ]);

    const updated = await prisma.proposal.findUnique({
      where: { id: parseInt(id) },
      include: {
        mention: true,
        creator: { select: { id: true, firstName: true, lastName: true } },
        tutor: { select: { id: true, firstName: true, lastName: true } },
        selections: {
          where: { student: { committed: true } },
          include: {
            student: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                averageGrade: true,
              },
            },
          },
          orderBy: { priority: "asc" },
        },
        assignedStudents: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("Assign student error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/proposals/:id
// Student-owned edit & resubmit for proposals in TO_BE_CORRECTED status.
const updateProposal = async (req, res) => {
  try {
    const proposalId = parseInt(req.params.id);
    if (Number.isNaN(proposalId)) {
      return res.status(400).json({ error: "Invalid proposal id" });
    }

    const existing = await prisma.proposal.findUnique({
      where: { id: proposalId },
      select: { id: true, creatorId: true, status: true },
    });

    if (!existing) {
      return res.status(404).json({ error: "Proposal not found" });
    }

    if (existing.creatorId !== req.user.id) {
      return res
        .status(403)
        .json({ error: "Solo el propietario puede editar la propuesta" });
    }

    if (existing.status !== "TO_BE_CORRECTED") {
      return res.status(409).json({
        error: "Solo se pueden editar propuestas en estado A corregir",
      });
    }

    const {
      title,
      description,
      mentionId,
      maxSlots,
      academicYear,
      isGroup,
      isPaid,
      offerOrigin,
      callPeriod,
      period,
      offerPeriod,
      subjectType,
      department,
      institution,
      requiredKnowledge,
    } = req.body;

    if (!title || !description || !mentionId || !academicYear) {
      return res.status(400).json({
        error: "Title, description, mentionId and academicYear are required",
      });
    }

    const proposal = await prisma.proposal.update({
      where: { id: proposalId },
      data: {
        title,
        description,
        mentionId,
        maxSlots: maxSlots || 1,
        academicYear,
        isGroup: isGroup || false,
        isPaid: isPaid || false,
        offerOrigin,
        callPeriod,
        period,
        offerPeriod,
        subjectType,
        department,
        institution,
        requiredKnowledge,
        status: "PENDING",
        rejectionReason: null,
      },
      include: {
        mention: true,
        creator: { select: { id: true, firstName: true, lastName: true } },
        tutor: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    res.status(200).json(proposal);
  } catch (error) {
    console.error("Update proposal error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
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
};
