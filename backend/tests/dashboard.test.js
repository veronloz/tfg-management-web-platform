const request = require('supertest');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const app = require('../src/app');

const prisma = new PrismaClient();

const login = async (email, password = 'Password1') => {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.token;
};

describe('GET /api/dashboard/*', () => {
  let coordToken;
  let studentToken;
  let profId;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);

    const dashStudent = await prisma.user.create({
      data: {
        firstName: 'Dash',
        lastName: 'Student',
        email: 'dash.student@uab.cat',
        passwordHash,
        niu: '8000001',
        role: 'STUDENT',
        mentionId: 1,
      },
    });

    coordToken = await login('testcoord@autonoma.cat');
    studentToken = await login('dash.student@uab.cat');

    const prof = await prisma.user.findUnique({ where: { email: 'testprof@autonoma.cat' } });
    profId = prof.id;

    // Create a proposal with an assigned student so the export endpoint returns 200
    const exportProposal = await prisma.proposal.create({
      data: {
        title: 'Export test proposal',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        assignedSlots: 1,
        status: 'CLOSED',
        mentionId: 1,
        creatorId: prof.id,
        tutorId: prof.id,
      },
    });

    await prisma.user.update({
      where: { id: dashStudent.id },
      data: { assignedProposalId: exportProposal.id },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(401);
  });

  it('returns 403 for student', async () => {
    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });

  it('GET /api/dashboard returns counts for coordinator', async () => {
    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${coordToken}`);
    expect(res.status).toBe(200);
    expect(typeof res.body.pendingProposals).toBe('number');
    expect(typeof res.body.withoutTutorProposals).toBe('number');
    expect(typeof res.body.registeredStudents).toBe('number');
    expect(typeof res.body.registeredProfessors).toBe('number');
  });

  it('GET /api/dashboard/students returns array', async () => {
    const res = await request(app)
      .get('/api/dashboard/students')
      .set('Authorization', `Bearer ${coordToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/dashboard/professors returns array', async () => {
    const res = await request(app)
      .get('/api/dashboard/professors')
      .set('Authorization', `Bearer ${coordToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/dashboard/mentions returns array', async () => {
    const res = await request(app)
      .get('/api/dashboard/mentions')
      .set('Authorization', `Bearer ${coordToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('PUT /api/dashboard/professors/:id/mentions updates professor mentions → 200', async () => {
    const res = await request(app)
      .put(`/api/dashboard/professors/${profId}/mentions`)
      .set('Authorization', `Bearer ${coordToken}`)
      .send({ mentionIds: [1, 2] });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('PUT /api/dashboard/professors/:id/mentions returns 403 for student', async () => {
    const res = await request(app)
      .put(`/api/dashboard/professors/${profId}/mentions`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ mentionIds: [1] });
    expect(res.status).toBe(403);
  });

  it('GET /api/dashboard/export returns 200 with Excel content-type', async () => {
    const res = await request(app)
      .get('/api/dashboard/export')
      .set('Authorization', `Bearer ${coordToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/spreadsheetml|excel|octet-stream/);
  });
});
