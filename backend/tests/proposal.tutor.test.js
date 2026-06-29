const request = require('supertest');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const app = require('../src/app');

const prisma = new PrismaClient();

const login = async (email, password = 'Password1') => {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.token;
};

describe('PATCH /api/proposals/:id/tutor', () => {
  let profToken;
  let studentToken;
  let profId;
  let openForTutoringId;
  let coordProposalId;
  let pendingProposalId;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);

    const student = await prisma.user.create({
      data: {
        firstName: 'Tutor',
        lastName: 'Student',
        email: 'tutor.student@uab.cat',
        passwordHash,
        niu: '7600001',
        role: 'STUDENT',
        mentionId: 1,
      },
    });

    profToken = await login('testprof@autonoma.cat');
    studentToken = await login('tutor.student@uab.cat');

    const prof = await prisma.user.findUnique({ where: { email: 'testprof@autonoma.cat' } });
    profId = prof.id;

    // Created by a student: tutoring it is the student's own TFG, so it CLOSES.
    const openForTutoring = await prisma.proposal.create({
      data: {
        title: 'Tutor proposal OPEN_FOR_TUTORING',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'OPEN_FOR_TUTORING',
        mentionId: 1,
        creatorId: student.id,
      },
    });
    openForTutoringId = openForTutoring.id;

    // Created by a coordinator: tutoring it opens it for student inscription.
    const coordinator = await prisma.user.findUnique({ where: { email: 'testcoord@autonoma.cat' } });
    const coordProposal = await prisma.proposal.create({
      data: {
        title: 'Coordinator proposal OPEN_FOR_TUTORING',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'OPEN_FOR_TUTORING',
        mentionId: 1,
        creatorId: coordinator.id,
      },
    });
    coordProposalId = coordProposal.id;

    const pending = await prisma.proposal.create({
      data: {
        title: 'Tutor proposal PENDING',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'PENDING',
        mentionId: 1,
        creatorId: student.id,
      },
    });
    pendingProposalId = pending.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 401 without token', async () => {
    const res = await request(app).patch(`/api/proposals/${openForTutoringId}/tutor`);
    expect(res.status).toBe(401);
  });

  it('returns 403 when a student tries to become tutor', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${openForTutoringId}/tutor`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });

  it('returns 404 for a non-existent proposal', async () => {
    const res = await request(app)
      .patch('/api/proposals/999999/tutor')
      .set('Authorization', `Bearer ${profToken}`);
    expect(res.status).toBe(404);
  });

  it('returns 400 when proposal is not in OPEN_FOR_TUTORING', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${pendingProposalId}/tutor`)
      .set('Authorization', `Bearer ${profToken}`);
    expect(res.status).toBe(400);
  });

  it('professor tutors a coordinator proposal → status becomes OPEN_FOR_INSCRIPTION', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${coordProposalId}/tutor`)
      .set('Authorization', `Bearer ${profToken}`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('OPEN_FOR_INSCRIPTION');
    expect(res.body.tutor.id).toBe(profId);
  });

  it('professor tutors a student proposal → status becomes CLOSED', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${openForTutoringId}/tutor`)
      .set('Authorization', `Bearer ${profToken}`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CLOSED');
    expect(res.body.tutor.id).toBe(profId);
  });
});
