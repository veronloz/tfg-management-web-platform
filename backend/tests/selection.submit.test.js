const request = require('supertest');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const app = require('../src/app');

const prisma = new PrismaClient();

const login = async (email, password = 'Password1') => {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.token;
};

describe('POST /api/selections + GET /api/selections/mine', () => {
  let coordToken;
  let studentToken;
  let studentWithProposalToken;
  let fullStudentToken;
  let openProposalId;
  let pendingProposalId;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);
    const prof = await prisma.user.findUnique({ where: { email: 'testprof@autonoma.cat' } });

    // Main student who will make selections
    const student = await prisma.user.create({
      data: {
        firstName: 'Submit',
        lastName: 'Student',
        email: 'submit.student@uab.cat',
        passwordHash,
        niu: '7800001',
        role: 'STUDENT',
        mentionId: 1,
      },
    });

    // Student who has already created a proposal (blocked from selecting)
    const studentWithProposal = await prisma.user.create({
      data: {
        firstName: 'Submit',
        lastName: 'WithProp',
        email: 'submit.withprop@uab.cat',
        passwordHash,
        niu: '7800002',
        role: 'STUDENT',
        mentionId: 1,
      },
    });

    // Student who already has 6 selections (at the limit)
    const fullStudent = await prisma.user.create({
      data: {
        firstName: 'Submit',
        lastName: 'Full',
        email: 'submit.full@uab.cat',
        passwordHash,
        niu: '7800003',
        role: 'STUDENT',
        mentionId: 1,
      },
    });

    coordToken = await login('testcoord@autonoma.cat');
    studentToken = await login('submit.student@uab.cat');
    studentWithProposalToken = await login('submit.withprop@uab.cat');
    fullStudentToken = await login('submit.full@uab.cat');

    // Open proposal the main student can select
    const open = await prisma.proposal.create({
      data: {
        title: 'Submit open proposal',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 3,
        status: 'OPEN_FOR_INSCRIPTION',
        mentionId: 1,
        creatorId: prof.id,
        tutorId: prof.id,
      },
    });
    openProposalId = open.id;

    // Pending proposal (not selectable)
    const pending = await prisma.proposal.create({
      data: {
        title: 'Submit pending proposal',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'PENDING',
        mentionId: 1,
        creatorId: prof.id,
      },
    });
    pendingProposalId = pending.id;

    // Proposal owned by studentWithProposal (so they can't select anything)
    await prisma.proposal.create({
      data: {
        title: 'Owned by withprop student',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'PENDING',
        mentionId: 1,
        creatorId: studentWithProposal.id,
      },
    });

    // Create 6 proposals and 6 selections for fullStudent
    for (let i = 0; i < 6; i++) {
      const p = await prisma.proposal.create({
        data: {
          title: `Full student proposal ${i}`,
          description: 'desc',
          academicYear: '2025-2026',
          maxSlots: 3,
          status: 'OPEN_FOR_INSCRIPTION',
          mentionId: 1,
          creatorId: prof.id,
          tutorId: prof.id,
        },
      });
      await prisma.tfgSelection.create({
        data: { studentId: fullStudent.id, proposalId: p.id, priority: i + 1 },
      });
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 401 without token', async () => {
    const res = await request(app).post('/api/selections').send({ proposalId: openProposalId });
    expect(res.status).toBe(401);
  });

  it('returns 403 for non-student (coordinator)', async () => {
    const res = await request(app)
      .post('/api/selections')
      .set('Authorization', `Bearer ${coordToken}`)
      .send({ proposalId: openProposalId });
    expect(res.status).toBe(403);
  });

  it('returns 403 when student has already created a proposal', async () => {
    const res = await request(app)
      .post('/api/selections')
      .set('Authorization', `Bearer ${studentWithProposalToken}`)
      .send({ proposalId: openProposalId });
    expect(res.status).toBe(403);
  });

  it('returns 403 when student has reached the 6-selection limit', async () => {
    const res = await request(app)
      .post('/api/selections')
      .set('Authorization', `Bearer ${fullStudentToken}`)
      .send({ proposalId: openProposalId });
    expect(res.status).toBe(403);
  });

  it('returns 400 when proposal is not OPEN_FOR_INSCRIPTION', async () => {
    const res = await request(app)
      .post('/api/selections')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ proposalId: pendingProposalId });
    expect(res.status).toBe(400);
  });

  it('creates a valid selection → 201', async () => {
    const res = await request(app)
      .post('/api/selections')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ proposalId: openProposalId, motivation: 'I am interested' });
    expect(res.status).toBe(201);
    expect(res.body.proposalId).toBe(openProposalId);
    expect(res.body.priority).toBe(1);
  });

  it('returns 400 for a duplicate selection', async () => {
    const res = await request(app)
      .post('/api/selections')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ proposalId: openProposalId });
    expect(res.status).toBe(400);
  });

  it('GET /api/selections/mine returns committed status and selections array', async () => {
    const res = await request(app)
      .get('/api/selections/mine')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(typeof res.body.committed).toBe('boolean');
    expect(Array.isArray(res.body.selections)).toBe(true);
    expect(res.body.selections.length).toBeGreaterThan(0);
  });
});
