const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// PATCH /api/professors/:id/mentions
const assignProfessorMentions = async (req, res) => {
  // Validar que mentionsIds es un array
  const { mentionsIds } = req.body;

  if (!Array.isArray(mentionsIds)) {
    return res.status(400).json({ error: "mentionsIds ha de ser un array" });
  }

  // Validar que el profesor existe
  const professor = await prisma.user.findUnique({
    where: { id: parseInt(req.params.id) },
  });

  if (!professor) {
    return res.status(404).json({ error: "Profesor no existeix" });
  }

  //Transacción para actualizar las menciones del profesor
  // deleteMany + createMany
    try {
        await prisma.$transaction(async (tx) => {
            // Eliminar las menciones actuales del profesor
            await tx.professorMention.deleteMany({
                where: { professorId: parseInt(req.params.id) },
            });

            // Crear las nuevas menciones del profesor
            const newMentions = mentionsIds.map((mentionId) => ({
                professorId: parseInt(req.params.id),
                mentionId: parseInt(mentionId),
            }));

            await tx.professorMention.createMany({
                data: newMentions,
            });

        });
        res.json({ message: "Mencions del profesor actualizadas correctamente" });
    }
    catch (error) {
        console.error("Error al actualizar las menciones del profesor:", error);
        return res.status(500).json({ error: "Error al actualizar las menciones del profesor" });
    }

};

module.exports = {
  assignProfessorMentions,
};
