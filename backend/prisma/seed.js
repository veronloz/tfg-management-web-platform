const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('Cleaning existing data...');
  await prisma.tfgSelection.deleteMany();
  await prisma.proposal.deleteMany();
  await prisma.professorMention.deleteMany();
  await prisma.user.deleteMany();
  await prisma.mention.deleteMany();

  console.log('Seeding mentions...');
  const mentions = await Promise.all([
    prisma.mention.create({ data: { id: 1, name: 'Enginyeria del Software' } }),
    prisma.mention.create({ data: { id: 2, name: 'Enginyeria de Computadors' } }),
    prisma.mention.create({ data: { id: 3, name: 'Computació' } }),
    prisma.mention.create({ data: { id: 4, name: 'Tecnologies de la Informació' } })
  ]);
  const [mES, mEC, mComp, mTI] = mentions;

  const passwordHash = await bcrypt.hash('Password1', 10);

  console.log('Seeding users...');
  const coordinator = await prisma.user.create({
    data: {
      firstName: 'Carla',
      lastName: 'Coordinadora',
      email: 'coord@autonoma.cat',
      passwordHash,
      niu: '1000001',
      role: 'COORDINATOR'
    }
  });

  const prof1 = await prisma.user.create({
    data: {
      firstName: 'Pablo',
      lastName: 'Profesor',
      email: 'pablo@autonoma.cat',
      passwordHash,
      niu: '2000001',
      role: 'PROFESSOR'
    }
  });

  const prof2 = await prisma.user.create({
    data: {
      firstName: 'Paula',
      lastName: 'Profesora',
      email: 'paula@autonoma.cat',
      passwordHash,
      niu: '2000002',
      role: 'PROFESSOR'
    }
  });

  const student1 = await prisma.user.create({
    data: {
      firstName: 'Ana',
      lastName: 'Alumna',
      email: 'ana@autonoma.cat',
      passwordHash,
      niu: '3000001',
      role: 'STUDENT',
      mentionId: mES.id,
      averageGrade: 8.45
    }
  });

  const student2 = await prisma.user.create({
    data: {
      firstName: 'Bruno',
      lastName: 'Alumno',
      email: 'bruno@autonoma.cat',
      passwordHash,
      niu: '3000002',
      role: 'STUDENT',
      mentionId: mComp.id,
      averageGrade: 7.10
    }
  });

  const student3 = await prisma.user.create({
    data: {
      firstName: 'Clara',
      lastName: 'Alumna',
      email: 'clara@autonoma.cat',
      passwordHash,
      niu: '3000003',
      role: 'STUDENT',
      mentionId: mTI.id,
      averageGrade: 9.20
    }
  });

  const student4 = await prisma.user.create({
    data: {
      firstName: 'Sergio',
      lastName: 'Torres',
      email: 'sergio@autonoma.cat',
      passwordHash,
      niu: '3000004',
      role: 'STUDENT',
      mentionId: mES.id,
      averageGrade: 6.75
    }
  });

  console.log('Linking professors to mentions...');
  await prisma.professorMention.createMany({
    data: [
      { professorId: prof1.id, mentionId: mES.id },
      { professorId: prof1.id, mentionId: mComp.id },
      { professorId: prof2.id, mentionId: mEC.id },
      { professorId: prof2.id, mentionId: mTI.id }
    ]
  });

  console.log('Seeding proposals...');
  const proposalsData = [
    {
      title: 'Plataforma web para gestión de TFGs',
      description: 'Diseño y desarrollo de una plataforma web para la gestión del ciclo de vida de los TFGs en la Escola.',
      academicYear: '2025-2026',
      maxSlots: 1,
      status: 'TUTOR_ASSIGNED',
      offerCode: 12001,
      requiredKnowledge: 'Coneixements de JavaScript, React i bases de dades relacionals.',
      isPaid: false,
      offerOrigin: 'Escola d\'Enginyeria',
      callPeriod: 'Ordinària',
      period: 'Anual',
      offerPeriod: '2025-09 / 2026-06',
      subjectType: 'Desenvolupament',
      department: 'Enginyeria de la Informació i de les Comunicacions',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mES.id,
      creatorId: prof1.id,
      tutorId: prof1.id
    },
    {
      title: 'Análisis de rendimiento en bases de datos distribuidas',
      description: 'Estudio comparativo del rendimiento de distintas bases de datos distribuidas bajo carga.',
      academicYear: '2025-2026',
      maxSlots: 2,
      status: 'STUDENT_ASSIGNED',
      offerCode: 12002,
      requiredKnowledge: 'Bases de dades, SQL, sistemes distribuïts.',
      isPaid: true,
      offerOrigin: 'Escola d\'Enginyeria',
      callPeriod: 'Ordinària',
      period: 'Semestral',
      offerPeriod: '2026-02 / 2026-06',
      subjectType: 'Recerca',
      department: 'Arquitectura de Computadors i Sistemes Operatius',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mEC.id,
      creatorId: prof2.id,
      tutorId: prof2.id
    },
    {
      title: 'Detección de anomalías con aprendizaje no supervisado',
      description: 'Aplicación de técnicas de clustering y autoencoders para detección de anomalías en logs.',
      academicYear: '2025-2026',
      maxSlots: 1,
      status: 'PENDING_VALIDATION',
      offerCode: 12003,
      requiredKnowledge: 'Python, fonaments de Machine Learning.',
      isPaid: false,
      offerOrigin: 'Proposta d\'estudiant',
      callPeriod: 'Ordinària',
      period: 'Semestral',
      offerPeriod: '2025-09 / 2026-01',
      subjectType: 'Recerca',
      department: 'Ciències de la Computació',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mComp.id,
      creatorId: student1.id
    },
    {
      title: 'Chatbot para la secretaría de la Escola',
      description: 'Asistente conversacional que responde a dudas frecuentes de estudiantes.',
      academicYear: '2025-2026',
      maxSlots: 1,
      status: 'PENDING_VALIDATION',
      offerCode: 12004,
      requiredKnowledge: 'NLP bàsic, integració d\'APIs.',
      isPaid: false,
      offerOrigin: 'Proposta d\'estudiant',
      callPeriod: 'Ordinària',
      period: 'Semestral',
      offerPeriod: '2026-02 / 2026-06',
      subjectType: 'Desenvolupament',
      department: 'Enginyeria de la Informació i de les Comunicacions',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mTI.id,
      creatorId: student2.id
    },
    {
      title: 'App móvil para reserva de laboratorios',
      description: 'Sistema multiplataforma para reservar salas y equipos de laboratorio.',
      academicYear: '2025-2026',
      maxSlots: 1,
      status: 'REJECTED',
      rejectionReason: 'El alcance propuesto solapa con un TFG ya aceptado del curso anterior.',
      offerCode: 12005,
      requiredKnowledge: 'Desenvolupament mòbil multiplataforma.',
      isPaid: false,
      offerOrigin: 'Proposta d\'estudiant',
      callPeriod: 'Ordinària',
      period: 'Anual',
      offerPeriod: '2025-09 / 2026-06',
      subjectType: 'Desenvolupament',
      department: 'Enginyeria de la Informació i de les Comunicacions',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mTI.id,
      creatorId: student3.id
    },
    {
      title: 'Visualización interactiva de datos académicos',
      description: 'Dashboard con D3.js para explorar matrículas y rendimiento de asignaturas.',
      academicYear: '2025-2026',
      maxSlots: 1,
      status: 'TUTOR_ASSIGNED',
      offerCode: 12006,
      requiredKnowledge: 'JavaScript, D3.js, visualització de dades.',
      isPaid: true,
      offerOrigin: 'Escola d\'Enginyeria',
      callPeriod: 'Ordinària',
      period: 'Semestral',
      offerPeriod: '2025-09 / 2026-01',
      subjectType: 'Desenvolupament',
      department: 'Enginyeria de la Informació i de les Comunicacions',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mES.id,
      creatorId: coordinator.id,
      tutorId: coordinator.id
    },
    {
      title: 'Seguretat en aplicacions web modernes',
      description: 'Estudi de vulnerabilitats OWASP Top 10 i implementació de contramedides en una app de demostració.',
      academicYear: '2025-2026',
      maxSlots: 1,
      status: 'TUTOR_ASSIGNED',
      offerCode: 12007,
      requiredKnowledge: 'Fonaments de seguretat, HTTP, autenticació.',
      isPaid: false,
      offerOrigin: 'Escola d\'Enginyeria',
      callPeriod: 'Ordinària',
      period: 'Anual',
      offerPeriod: '2025-09 / 2026-06',
      subjectType: 'Recerca',
      department: 'Enginyeria de la Informació i de les Comunicacions',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mES.id,
      creatorId: prof1.id,
      tutorId: prof1.id
    },
    {
      title: 'Integració de LLMs en eines de suport educatiu',
      description: 'Exploració de models de llenguatge per generar feedback automàtic en exercicis de programació.',
      academicYear: '2025-2026',
      maxSlots: 2,
      status: 'TUTOR_ASSIGNED',
      offerCode: 12008,
      requiredKnowledge: 'Python, APIs REST, nocions de NLP.',
      isPaid: false,
      offerOrigin: 'Escola d\'Enginyeria',
      callPeriod: 'Ordinària',
      period: 'Anual',
      offerPeriod: '2025-09 / 2026-06',
      subjectType: 'Recerca',
      department: 'Ciències de la Computació',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mComp.id,
      creatorId: prof1.id,
      tutorId: prof1.id
    },
    {
      title: 'Optimització de pipelines CI/CD amb contenidors',
      description: 'Disseny i avaluació de pipelines de desplegament continu usant Docker i GitHub Actions.',
      academicYear: '2025-2026',
      maxSlots: 1,
      status: 'TUTOR_ASSIGNED',
      offerCode: 12009,
      requiredKnowledge: 'Docker, Git, Linux bàsic.',
      isPaid: false,
      offerOrigin: 'Escola d\'Enginyeria',
      callPeriod: 'Ordinària',
      period: 'Semestral',
      offerPeriod: '2026-02 / 2026-06',
      subjectType: 'Desenvolupament',
      department: 'Arquitectura de Computadors i Sistemes Operatius',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mEC.id,
      creatorId: prof2.id,
      tutorId: prof2.id
    }
  ];

  for (const data of proposalsData) {
    const assignedSlots = data.status === 'STUDENT_ASSIGNED' ? data.maxSlots : 0;
    await prisma.proposal.create({ data: { ...data, assignedSlots } });
  }

  console.log('Seed completed.');
  console.log('Login with any account using password: Password1');
  console.log('  - coord@autonoma.cat     (COORDINATOR)');
  console.log('  - pablo@autonoma.cat     (PROFESSOR)');
  console.log('  - paula@autonoma.cat     (PROFESSOR)');
  console.log('  - ana@autonoma.cat       (STUDENT)');
  console.log('  - bruno@autonoma.cat     (STUDENT)');
  console.log('  - clara@autonoma.cat     (STUDENT)');
  console.log('  - sergio@autonoma.cat    (STUDENT - no proposals)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
