const request = require('supertest');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const app = require('../src/app');

const prisma = new PrismaClient();

const login = async (email, password = 'Password1') => {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.token;
};

describe('GET /api/proposals (list + detail + available)', () => {
  let coordToken;
  let profToken;
  let studentToken;
  let openProposalId;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);

    const student = await prisma.user.create({
      data: {
        firstName: 'List',
        lastName: 'Student',
        email: 'list.student@uab.cat',
        passwordHash,
        niu: '7400001',
        role: 'STUDENT',
        mentionId: 1,
      },
    });

    coordToken = await login('testcoord@autonoma.cat');
    profToken = await login('testprof@autonoma.cat');
    studentToken = await login('list.student@uab.cat');

    const prof = await prisma.user.findUnique({ where: { email: 'testprof@autonoma.cat' } });

    const open = await prisma.proposal.create({
      data: {
        title: 'List open proposal',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 2,
        status: 'OPEN_FOR_INSCRIPTION',
        mentionId: 1,
        creatorId: prof.id,
        tutorId: prof.id,
      },
    });
    openProposalId = open.id;

    await prisma.proposal.create({
      data: {
        title: 'List pending proposal',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'PENDING',
        mentionId: 1,
        creatorId: student.id,
      },
    });

    await prisma.proposal.create({
      data: {
        title: 'List tutoring proposal',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'OPEN_FOR_TUTORING',
        mentionId: 1,
        creatorId: prof.id,
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/proposals');
    expect(res.status).toBe(401);
  });

  it('returns 200 and an array', async () => {
    const res = await request(app)
      .get('/api/proposals')
      .set('Authorization', `Bearer ${coordToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('filters by mentionId=1 — all results have mentionId 1', async () => {
    const res = await request(app)
      .get('/api/proposals?mentionId=1')
      .set('Authorization', `Bearer ${coordToken}`);
    expect(res.status).toBe(200);
    expect(res.body.every((p) => p.mentionId === 1)).toBe(true);
  });

  it('filters by status=PENDING — all results are PENDING', async () => {
    const res = await request(app)
      .get('/api/proposals?status=PENDING')
      .set('Authorization', `Bearer ${coordToken}`);
    expect(res.status).toBe(200);
    expect(res.body.every((p) => p.status === 'PENDING')).toBe(true);
  });

  it('GET /proposals/:id returns 200 for an existing proposal', async () => {
    const res = await request(app)
      .get(`/api/proposals/${openProposalId}`)
      .set('Authorization', `Bearer ${coordToken}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(openProposalId);
  });

  it('GET /proposals/:id returns 404 for a non-existent proposal', async () => {
    const res = await request(app)
      .get('/api/proposals/999999')
      .set('Authorization', `Bearer ${coordToken}`);
    expect(res.status).toBe(404);
  });

  it('GET /proposals/available-for-tutoring returns 200 for professor', async () => {
    const res = await request(app)
      .get('/api/proposals/available-for-tutoring')
      .set('Authorization', `Bearer ${profToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.every((p) => p.status === 'OPEN_FOR_TUTORING')).toBe(true);
  });

  it('GET /proposals/available-for-tutoring returns 403 for student', async () => {
    const res = await request(app)
      .get('/api/proposals/available-for-tutoring')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });

  it('GET /proposals/available-for-selection returns 200 for student', async () => {
    const res = await request(app)
      .get('/api/proposals/available-for-selection')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /proposals/available-for-selection returns 403 for coordinator', async () => {
    const res = await request(app)
      .get('/api/proposals/available-for-selection')
      .set('Authorization', `Bearer ${coordToken}`);
    expect(res.status).toBe(403);
  });
});
