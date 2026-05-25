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

  // ── Staff ──────────────────────────────────────────────────────────────────
  console.log('Seeding staff...');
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

  const prof3 = await prisma.user.create({
    data: {
      firstName: 'Profesor',
      lastName: 'No Mentions',
      email: 'profesor_no_mentions@autonoma.cat',
      passwordHash,
      niu: '2000003',
      role: 'PROFESSOR'
    }
  });

  await prisma.professorMention.createMany({
    data: [
      { professorId: prof1.id, mentionId: mES.id },
      { professorId: prof1.id, mentionId: mComp.id },
      { professorId: prof2.id, mentionId: mEC.id },
      { professorId: prof2.id, mentionId: mTI.id }
    ]
  });

  // ── Scenario students ──────────────────────────────────────────────────────
  // Each student's firstName+lastName and email encode their test scenario.
  // NIU range 3001001–3001007 reserved for scenario students.
  console.log('Seeding scenario students...');

  // Scenario 1: student has created a proposal still PENDING
  const studentPendingProposal = await prisma.user.create({
    data: {
      firstName: 'student_pending',
      lastName: 'proposal',
      email: 'student_pending_proposal@autonoma.cat',
      passwordHash,
      niu: '3001001',
      role: 'STUDENT',
      mentionId: mES.id,
      averageGrade: 7.50
    }
  });

  // Scenario 2: student has created a proposal that was validated (OPEN_FOR_TUTORING)
  const studentValidatedProposal = await prisma.user.create({
    data: {
      firstName: 'student_validated',
      lastName: 'proposal',
      email: 'student_validated_proposal@autonoma.cat',
      passwordHash,
      niu: '3001002',
      role: 'STUDENT',
      mentionId: mComp.id,
      averageGrade: 8.00
    }
  });

  // Scenario 3: student has created a proposal that was REJECTED
  const studentRejectedProposal = await prisma.user.create({
    data: {
      firstName: 'student_rejected',
      lastName: 'proposal',
      email: 'student_rejected_proposal@autonoma.cat',
      passwordHash,
      niu: '3001003',
      role: 'STUDENT',
      mentionId: mTI.id,
      averageGrade: 6.80
    }
  });

  // Scenario 4: student has no proposal at all (first)
  const studentNoProposalWithSelection = await prisma.user.create({
    data: {
      firstName: 'student_no_proposal',
      lastName: 'with_selection',
      email: 'student_no_proposal_with_selection@autonoma.cat',
      passwordHash,
      niu: '3001004',
      role: 'STUDENT',
      mentionId: mES.id,
      averageGrade: 7.20
    }
  });

  // Scenario 5: student has no proposal at all (second)
  const studentNoProposalWithoutSelection = await prisma.user.create({
    data: {
      firstName: 'student_no_proposal',
      lastName: 'without_selection',
      email: 'student_no_proposal_without_selection@autonoma.cat',
      passwordHash,
      niu: '3001005',
      role: 'STUDENT',
      mentionId: mEC.id,
      averageGrade: 8.90
    }
  });

  // Bonus 1: student has created a proposal with a tutor already assigned (OPEN_FOR_INSCRIPTION)
  // Useful for testing the "submitted and accepted with tutor" view.
  const studentTutorAssignedProposal = await prisma.user.create({
    data: {
      firstName: 'student_tutor_assigned',
      lastName: 'proposal',
      email: 'student_tutor_assigned_proposal@autonoma.cat',
      passwordHash,
      niu: '3001006',
      role: 'STUDENT',
      mentionId: mES.id,
      averageGrade: 9.10
    }
  });

  // Bonus 2: student who is the final assignee on a professor's CLOSED proposal.
  // assignedProposalId is set after the proposal is created below. Already
  // committed: assignment implies they had finalized their selection list.
  const studentFinalAssignedProposal = await prisma.user.create({
    data: {
      firstName: 'student_final_assigned',
      lastName: 'proposal',
      email: 'student_final_assigned_proposal@autonoma.cat',
      passwordHash,
      niu: '3001007',
      role: 'STUDENT',
      mentionId: mEC.id,
      averageGrade: 8.60,
      committed: true
    }
  });

  // Scenario 6: student has committed selections (visible to professors as candidates)
  const studentCommittedSelection = await prisma.user.create({
    data: {
      firstName: 'student_committed',
      lastName: 'selection',
      email: 'student_committed_selection@autonoma.cat',
      passwordHash,
      niu: '3001008',
      role: 'STUDENT',
      mentionId: mES.id,
      averageGrade: 8.40,
      committed: true
    }
  });

  // ── Professor / coordinator proposals ─────────────────────────────────────
  console.log('Seeding professor proposals...');
  const professorProposals = [
    {
      title: 'Plataforma web para gestión de TFGs',
      description: 'Diseño y desarrollo de una plataforma web para la gestión del ciclo de vida de los TFGs en la Escola.',
      academicYear: '2025-2026',
      maxSlots: 1,
      status: 'OPEN_FOR_INSCRIPTION',
      offerCode: 12001,
      requiredKnowledge: 'Coneixements de JavaScript, React i bases de dades relacionals.',
      isPaid: false,
      offerOrigin: "Escola d'Enginyeria",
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
      title: 'Seguretat en aplicacions web modernes',
      description: 'Estudi de vulnerabilitats OWASP Top 10 i implementació de contramedides en una app de demostració.',
      academicYear: '2025-2026',
      maxSlots: 1,
      status: 'OPEN_FOR_INSCRIPTION',
      offerCode: 12002,
      requiredKnowledge: 'Fonaments de seguretat, HTTP, autenticació.',
      isPaid: false,
      offerOrigin: "Escola d'Enginyeria",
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
      status: 'OPEN_FOR_INSCRIPTION',
      offerCode: 12003,
      requiredKnowledge: 'Python, APIs REST, nocions de NLP.',
      isPaid: false,
      offerOrigin: "Escola d'Enginyeria",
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
      status: 'OPEN_FOR_INSCRIPTION',
      offerCode: 12004,
      requiredKnowledge: 'Docker, Git, Linux bàsic.',
      isPaid: false,
      offerOrigin: "Escola d'Enginyeria",
      callPeriod: 'Ordinària',
      period: 'Semestral',
      offerPeriod: '2026-02 / 2026-06',
      subjectType: 'Desenvolupament',
      department: 'Arquitectura de Computadors i Sistemes Operatius',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mEC.id,
      creatorId: prof2.id,
      tutorId: prof2.id
    },
    {
      title: 'Visualització interactiva de dades acadèmiques',
      description: 'Dashboard amb D3.js per explorar matrícules i rendiment d\'assignatures.',
      academicYear: '2025-2026',
      maxSlots: 1,
      status: 'OPEN_FOR_INSCRIPTION',
      offerCode: 12005,
      requiredKnowledge: 'JavaScript, D3.js, visualització de dades.',
      isPaid: true,
      offerOrigin: "Escola d'Enginyeria",
      callPeriod: 'Ordinària',
      period: 'Semestral',
      offerPeriod: '2025-09 / 2026-01',
      subjectType: 'Desenvolupament',
      department: 'Enginyeria de la Informació i de les Comunicacions',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mES.id,
      creatorId: coordinator.id,
      tutorId: coordinator.id
    }
  ];

  const createdProfessorProposals = [];
  for (const data of professorProposals) {
    const created = await prisma.proposal.create({ data: { ...data, assignedSlots: 0 } });
    createdProfessorProposals.push(created);
  }

  // This CLOSED proposal needs its ID to link studentFinalAssignedProposal below.
  const proposalFullyAssigned = await prisma.proposal.create({
    data: {
      title: 'Anàlisi de rendiment en bases de dades distribuïdes',
      description: 'Estudi comparatiu del rendiment de distintes bases de dades distribuïdes sota càrrega.',
      academicYear: '2025-2026',
      maxSlots: 1,
      assignedSlots: 1,
      status: 'CLOSED',
      offerCode: 12006,
      requiredKnowledge: 'Bases de dades, SQL, sistemes distribuïts.',
      isPaid: true,
      offerOrigin: "Escola d'Enginyeria",
      callPeriod: 'Ordinària',
      period: 'Semestral',
      offerPeriod: '2026-02 / 2026-06',
      subjectType: 'Recerca',
      department: 'Arquitectura de Computadors i Sistemes Operatius',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mEC.id,
      creatorId: prof2.id,
      tutorId: prof2.id
    }
  });

  // Link studentFinalAssignedProposal to the CLOSED proposal.
  await prisma.user.update({
    where: { id: studentFinalAssignedProposal.id },
    data: { assignedProposalId: proposalFullyAssigned.id }
  });

  // ── Student-created proposals (one per relevant scenario) ──────────────────
  console.log('Seeding student proposals...');

  // Scenario 1: PENDING — submitted, awaiting coordinator review
  await prisma.proposal.create({
    data: {
      title: 'Detecció d\'anomalies amb aprenentatge no supervisat',
      description: 'Aplicació de tècniques de clustering i autoencoders per a la detecció d\'anomalies en logs.',
      academicYear: '2025-2026',
      maxSlots: 1,
      assignedSlots: 1,
      status: 'PENDING',
      offerCode: 12010,
      requiredKnowledge: 'Python, fonaments de Machine Learning.',
      isPaid: false,
      offerOrigin: "Proposta d'estudiant",
      callPeriod: 'Ordinària',
      period: 'Semestral',
      offerPeriod: '2025-09 / 2026-01',
      subjectType: 'Recerca',
      department: 'Ciències de la Computació',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mES.id,
      creatorId: studentPendingProposal.id
    }
  });

  // Scenario 2: OPEN_FOR_TUTORING — validated by coordinator, no tutor assigned yet
  await prisma.proposal.create({
    data: {
      title: 'Chatbot per a la secretaria de l\'Escola',
      description: 'Assistent conversacional que respon a dubtes freqüents dels estudiants.',
      academicYear: '2025-2026',
      maxSlots: 1,
      assignedSlots: 1,
      status: 'OPEN_FOR_TUTORING',
      offerCode: 12011,
      requiredKnowledge: 'NLP bàsic, integració d\'APIs.',
      isPaid: false,
      offerOrigin: "Proposta d'estudiant",
      callPeriod: 'Ordinària',
      period: 'Semestral',
      offerPeriod: '2026-02 / 2026-06',
      subjectType: 'Desenvolupament',
      department: 'Enginyeria de la Informació i de les Comunicacions',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mComp.id,
      creatorId: studentValidatedProposal.id
    }
  });

  // Scenario 3: TO_BE_CORRECTED — coordinator rejected the proposal with a reason
  await prisma.proposal.create({
    data: {
      title: 'App mòbil per a reserva de laboratoris',
      description: 'Sistema multiplataforma per reservar sales i equips de laboratori.',
      academicYear: '2025-2026',
      maxSlots: 1,
      assignedSlots: 1,
      status: 'TO_BE_CORRECTED',
      rejectionReason: 'L\'abast proposat solapa amb un TFG ja acceptat del curs anterior.',
      offerCode: 12012,
      requiredKnowledge: 'Desenvolupament mòbil multiplataforma.',
      isPaid: false,
      offerOrigin: "Proposta d'estudiant",
      callPeriod: 'Ordinària',
      period: 'Anual',
      offerPeriod: '2025-09 / 2026-06',
      subjectType: 'Desenvolupament',
      department: 'Enginyeria de la Informació i de les Comunicacions',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mTI.id,
      creatorId: studentRejectedProposal.id
    }
  });

  // Bonus 1: CLOSED — student's proposal was validated and a tutor accepted it
  const proposalWithTutorAssigned = await prisma.proposal.create({
    data: {
      title: 'Sistema de recomanació de recursos d\'aprenentatge',
      description: 'Motor de recomanació basat en filtrat col·laboratiu per suggerir materials a estudiants.',
      academicYear: '2025-2026',
      maxSlots: 1,
      assignedSlots: 1,
      status: 'CLOSED',
      offerCode: 12013,
      requiredKnowledge: 'Python, algorismes de recomanació, bases de dades.',
      isPaid: false,
      offerOrigin: "Proposta d'estudiant",
      callPeriod: 'Ordinària',
      period: 'Anual',
      offerPeriod: '2025-09 / 2026-06',
      subjectType: 'Recerca',
      department: 'Ciències de la Computació',
      institution: 'Universitat Autònoma de Barcelona',
      mentionId: mES.id,
      creatorId: studentTutorAssignedProposal.id,
      tutorId: prof1.id
    }
  });

  
  await prisma.user.update({
    where: { id: studentTutorAssignedProposal.id },
    data: { assignedProposalId: proposalWithTutorAssigned.id }
  });

  const motivationText = [
    'M\'agradaria molt treballar en aquest projecte perquè combina els meus interessos en IA i educació.',
    'Crec que aquest projecte s\'ajusta molt bé al meu perfil i m\'apassionaria desenvolupar-lo.',
    'Aquest tema és molt rellevant i crec que podria aportar una perspectiva interessant al projecte.',
    'M\'encantaria tenir l\'oportunitat de treballar en aquest projecte i aprendre més sobre el tema.'
  ];
  const selectionCandidates = createdProfessorProposals.filter(p =>
    p.mentionId === studentNoProposalWithSelection.mentionId &&
    p.status === 'OPEN_FOR_INSCRIPTION' && p.assignedSlots < p.maxSlots
  ).slice(0, 4);

  await prisma.tfgSelection.createMany({
    data: selectionCandidates.map((p, index) => ({
      studentId: studentNoProposalWithSelection.id,
      proposalId: p.id,
      priority: index + 1,
      motivation: motivationText[index],
    })),
  });

  // Committed student picks from the same pool so professors see them as candidates.
  const committedSelectionCandidates = createdProfessorProposals.filter(p =>
    p.mentionId === studentCommittedSelection.mentionId &&
    p.status === 'OPEN_FOR_INSCRIPTION' && p.assignedSlots < p.maxSlots
  ).slice(0, 3);

  await prisma.tfgSelection.createMany({
    data: committedSelectionCandidates.map((p, index) => ({
      studentId: studentCommittedSelection.id,
      proposalId: p.id,
      priority: index + 1,
      motivation: motivationText[index],
    })),
  });
  





  // ── Summary ────────────────────────────────────────────────────────────────
  console.log('\nSeed completed. All accounts use password: Password1\n');
  console.log('Staff:');
  console.log('  coord@autonoma.cat                          (COORDINATOR)');
  console.log('  pablo@autonoma.cat                          (PROFESSOR)');
  console.log('  paula@autonoma.cat                          (PROFESSOR)');
  console.log('\nScenario students:');
  console.log('  student_pending_proposal@autonoma.cat              proposal: PENDING');
  console.log('  student_validated_proposal@autonoma.cat            proposal: OPEN_FOR_TUTORING (validated)');
  console.log('  student_rejected_proposal@autonoma.cat             proposal: TO_BE_CORRECTED');
  console.log('  student_no_proposal_with_selection@autonoma.cat    no proposal, has TFG selections (NOT committed)');
  console.log('  student_committed_selection@autonoma.cat           no proposal, has TFG selections (COMMITTED)');
  console.log('  student_no_proposal_without_selection@autonoma.cat no proposal, no selections');
  console.log('  student_tutor_assigned_proposal@autonoma.cat       proposal: CLOSED (tutor assigned) (bonus)');
  console.log('  student_final_assigned_proposal@autonoma.cat       assigned to CLOSED proposal (bonus)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
