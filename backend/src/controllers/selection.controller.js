const { PrismaClient } = require("@prisma/client");
  const prisma = new PrismaClient();

  const submitSelections = async (req, res) => {
    // 1. Validar rol
    const { proposalId, motivation } = req.body
    // 2. Extraer selections del body
    // 3. Validar cantidad, prioridades únicas, rango 1-6, no propia
    // 4. Validar que las propuestas existen y no están en estados inválidos
    // 5. Borrar selecciones previas del estudiante + insertar nuevas (transacción)
    // 6. Responder

    prisma.tfgSelection.count({ where: { studentId: req.user.id } })
  };

  module.exports = { submitSelections };