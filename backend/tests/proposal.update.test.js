const request = require('supertest');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const app = require('../src/app');

const prisma = new PrismaClient();

const login = async (email, password = 'Password1') => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email, password });
  return res.body.token;
};

const validPayload = (overrides = {}) => ({
  title: 'Updated title',
  description: 'Updated description',
  mentionId: 1,
  academicYear: '2025-2026',
  maxSlots: 1,
  ...overrides,
});

describe('PATCH /api/proposals/:id', () => {
  let ownerToken;
  let ownerId;
  let otherStudentToken;
  let coordinatorToken;
  let toCorrectProposalId;
  let pendingProposalId;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);

    const owner = await prisma.user.create({
      data: {
        firstName: 'Owner',
        lastName: 'Student',
        email: 'owner.update@uab.cat',
        passwordHash,
        niu: '7200001',
        role: 'STUDENT',
        mentionId: 1,
      },
    });
    ownerId = owner.id;

    await prisma.user.create({
      data: {
        firstName: 'Other',
        lastName: 'Student',
        email: 'other.update@uab.cat',
        passwordHash,
        niu: '7200002',
        role: 'STUDENT',
        mentionId: 1,
      },
    });

    const toCorrect = await prisma.proposal.create({
      data: {
        title: 'Original to-correct',
        description: 'Original desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'TO_BE_CORRECTED',
        rejectionReason: 'Please clarify scope',
        mentionId: 1,
        creatorId: owner.id,
      },
    });
    toCorrectProposalId = toCorrect.id;

    const pending = await prisma.proposal.create({
      data: {
        title: 'Original pending',
        description: 'Pending desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'PENDING',
        mentionId: 1,
        creatorId: owner.id,
      },
    });
    pendingProposalId = pending.id;

    ownerToken = await login('owner.update@uab.cat');
    otherStudentToken = await login('other.update@uab.cat');
    coordinatorToken = await login('testcoord@autonoma.cat');
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 401 without token', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${toCorrectProposalId}`)
      .send(validPayload());
    expect(res.status).toBe(401);
  });

  it('returns 403 when the student is not the owner', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${toCorrectProposalId}`)
      .set('Authorization', `Bearer ${otherStudentToken}`)
      .send(validPayload());
    expect(res.status).toBe(403);
  });

  it('returns 403 when the user is not a STUDENT', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${toCorrectProposalId}`)
      .set('Authorization', `Bearer ${coordinatorToken}`)
      .send(validPayload());
    expect(res.status).toBe(403);
  });

  it('returns 404 when the proposal does not exist', async () => {
    const res = await request(app)
      .patch('/api/proposals/999999')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(validPayload());
    expect(res.status).toBe(404);
  });

  it('returns 409 when the proposal is not in TO_BE_CORRECTED status', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${pendingProposalId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(validPayload());
    expect(res.status).toBe(409);
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${toCorrectProposalId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ title: 'only title' });
    expect(res.status).toBe(400);
  });

  it('updates the proposal, resets status to PENDING and clears rejectionReason', async () => {
    const res = await request(app)
      .patch(`/api/proposals/${toCorrectProposalId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(validPayload({ title: 'Corrected title' }));

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Corrected title');
    expect(res.body.status).toBe('PENDING');
    expect(res.body.rejectionReason).toBeNull();
    expect(res.body.creator.id).toBe(ownerId);

    const db = await prisma.proposal.findUnique({
      where: { id: toCorrectProposalId },
    });
    expect(db.status).toBe('PENDING');
    expect(db.rejectionReason).toBeNull();
    expect(db.title).toBe('Corrected title');
  });
});
