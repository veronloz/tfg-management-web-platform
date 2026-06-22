const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const ExcelJS = require("exceljs");

// GET /api/export
const exportAssignments = async (req, res) => {
  try {
    // Create the workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Propostes");
    worksheet.columns = [
      { header: "Menció", key: "mention", width: 30 },
      { header: "Codi", key: "code", width: 10 },
      { header: "Títol", key: "title", width: 50 },
      { header: "Professor/a", key: "professor", width: 30 },
      { header: "Estudiants", key: "students", width: 40 },
    ];

    // Formating
    worksheet.getRow(1).font = { bold: true };
    worksheet.getColumn(2).alignment = { horizontal: "center" };
    worksheet.getColumn(5).alignment = { wrapText: true, vertical: "top" };

    const finalProposals = await prisma.proposal.findMany({
      where: { assignedStudents: { some: {} }, tutorId: { not: null } },
      select: {
        id: true,
        title: true,
        mention: { select: { name: true } },
        tutor: { select: { firstName: true, lastName: true } },
        assignedStudents: { select: { firstName: true, lastName: true } },
      },
    });

    if (finalProposals.length === 0) {
      return res
        .status(404)
        .json({ error: "No hi ha propostes amb assignacions finals" });
    }

    // Add rows to the worksheet
    finalProposals.forEach((proposal) => {
      // Professor name
      const professorName = `${proposal.tutor.firstName} ${proposal.tutor.lastName}`;
      //Student name
      const studentNames = proposal.assignedStudents
        .map((s) => `${s.firstName} ${s.lastName}`)
        .join("\n");

      // The other columns
      worksheet.addRow({
        mention: proposal.mention.name,
        code: proposal.id,
        title: proposal.title,
        professor: professorName,
        students: studentNames,
      });

      // Add a bit of formatting
      worksheet.columns.forEach((column) => {
        column.alignment = {
          ...(column.alignment || {}),
          vertical: "top",
        };
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="assignacions_tfg.xlsx"',
    );
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Export document error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { exportAssignments };
