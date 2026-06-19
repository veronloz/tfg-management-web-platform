const request = require('supertest');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const app = require('../src/app');

const prisma = new PrismaClient();

const login = async (email, password = 'Password1') => {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.token;
};

describe('PATCH /api/proposals/:id/validate', () => {
  let coordToken;
  let studentToken;
  let pendingProposalId;
  let nonPendingProposalId;
  let toRejectId;
  let toCorrectId;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);

    const student = await prisma.user.create({
      data: {
        firstName: 'Val',
        lastName: 'Student',
        email: 'val.student@uab.cat',
        passwordHash,
        niu: '7500001',
        role: 'STUDENT',
        mentionId: 1,
      },
    });

    coordToken = await login('testcoord@autonoma.cat');
    studentToken = await login('val.student@uab.cat');

    const pending = await prisma.proposal.create({
      data: {
        title: 'Proposal to accept',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'PENDING',
        mentionId: 1,
        creatorId: student.id,
      },
    });
    pendingProposalId = pending.id;

    const nonPending = await prisma.proposal.create({
      data: {
        title: 'Already open proposal',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'OPEN_FOR_TUTORING',
        mentionId: 1,
        creatorId: student.id,
      },
    });
    nonPendingProposalId = nonPending.id;

    const toReject = await prisma.proposal.create({
      data: {
        title: 'Proposal to reject',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'PENDING',
        mentionId: 1,
        creatorId: student.id,
      },
    });
    toRejectId = toReject.id;

    const toCorrect = await prisma.proposal.create({
      data: {
        title: 'Proposal to correct',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'PENDING',
        mentionId: 1,
        creatorId: student.id,
      },
    });
    toCorrectId = toCorrect.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 401 without token', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${pendingProposalId}/validate`)
      .send({ action: 'accept' });
    expect(res.status).toBe(401);
  });

  it('returns 403 for non-coordinator (student)', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${pendingProposalId}/validate`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ action: 'accept' });
    expect(res.status).toBe(403);
  });

  it('returns 404 for a non-existent proposal', async () => {
    const res = await request(app)
      .patch('/api/proposals/999999/validate')
      .set('Authorization', `Bearer ${coordToken}`)
      .send({ action: 'accept' });
    expect(res.status).toBe(404);
  });

  it('returns 400 when proposal is not PENDING', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${nonPendingProposalId}/validate`)
      .set('Authorization', `Bearer ${coordToken}`)
      .send({ action: 'accept' });
    expect(res.status).toBe(400);
  });

  it('returns 400 for reject without rejectionReason', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${pendingProposalId}/validate`)
      .set('Authorization', `Bearer ${coordToken}`)
      .send({ action: 'reject' });
    expect(res.status).toBe(400);
  });

  it('accept → status becomes OPEN_FOR_TUTORING', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${pendingProposalId}/validate`)
      .set('Authorization', `Bearer ${coordToken}`)
      .send({ action: 'accept' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('OPEN_FOR_TUTORING');
    expect(res.body.rejectionReason).toBeNull();
  });

  it('reject with rejectionReason → status becomes REJECTED', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${toRejectId}/validate`)
      .set('Authorization', `Bearer ${coordToken}`)
      .send({ action: 'reject', rejectionReason: 'Out of scope' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('REJECTED');
    expect(res.body.rejectionReason).toBe('Out of scope');
  });

  it('request_correction → status becomes TO_BE_CORRECTED', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${toCorrectId}/validate`)
      .set('Authorization', `Bearer ${coordToken}`)
      .send({ action: 'request_correction', rejectionReason: 'Needs more detail' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('TO_BE_CORRECTED');
    expect(res.body.rejectionReason).toBe('Needs more detail');
  });
});
