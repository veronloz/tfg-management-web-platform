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

describe('PATCH /api/selections/reorder', () => {
  let studentToken;
  let studentId;
  let proposalIds;
  let selectionIds;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);

    const professor = await prisma.user.create({
      data: {
        firstName: 'Prof',
        lastName: 'Reorder',
        email: 'prof.reorder@autonoma.cat',
        passwordHash,
        niu: '7000001',
        role: 'PROFESSOR',
      },
    });

    const student = await prisma.user.create({
      data: {
        firstName: 'Rob',
        lastName: 'Reorder',
        email: 'rob.reorder@uab.cat',
        passwordHash,
        niu: '7100001',
        role: 'STUDENT',
        mentionId: 1,
      },
    });
    studentId = student.id;

    const proposals = await Promise.all(
      ['A', 'B', 'C'].map((label) =>
        prisma.proposal.create({
          data: {
            title: `Proposal ${label}`,
            description: `desc ${label}`,
            academicYear: '2025-2026',
            maxSlots: 1,
            status: 'OPEN_FOR_INSCRIPTION',
            mentionId: 1,
            creatorId: professor.id,
            tutorId: professor.id,
          },
        }),
      ),
    );
    proposalIds = proposals.map((p) => p.id);

    studentToken = await login('rob.reorder@uab.cat');

    for (const proposalId of proposalIds) {
      await request(app)
        .post('/api/selections')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ proposalId, motivation: 'm' });
    }

    const selections = await prisma.tfgSelection.findMany({
      where: { studentId },
      orderBy: { priority: 'asc' },
    });
    selectionIds = selections.map((s) => s.id);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 401 without token', async () => {
    const res = await request(app)
      .patch('/api/selections/reorder')
      .send({ order: selectionIds });
    expect(res.status).toBe(401);
  });

  it('returns 403 when role is not STUDENT', async () => {
    const coordToken = await login('testcoord@autonoma.cat');
    const res = await request(app)
      .patch('/api/selections/reorder')
      .set('Authorization', `Bearer ${coordToken}`)
      .send({ order: selectionIds });
    expect(res.status).toBe(403);
  });

  it('returns 400 when order is not an array', async () => {
    const res = await request(app)
      .patch('/api/selections/reorder')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ order: 'nope' });
    expect(res.status).toBe(400);
  });

  it('returns 400 when order contains ids not owned by the student', async () => {
    const res = await request(app)
      .patch('/api/selections/reorder')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ order: [selectionIds[0], selectionIds[1], 999999] });
    expect(res.status).toBe(400);
  });

  it('returns 400 when order length does not match', async () => {
    const res = await request(app)
      .patch('/api/selections/reorder')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ order: [selectionIds[0], selectionIds[1]] });
    expect(res.status).toBe(400);
  });

  it('reorders selections and updates priorities', async () => {
    const newOrder = [selectionIds[2], selectionIds[0], selectionIds[1]];
    const res = await request(app)
      .patch('/api/selections/reorder')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ order: newOrder });

    expect(res.status).toBe(200);
    expect(res.body.committed).toBe(false);
    expect(res.body.selections.map((s) => s.id)).toEqual(newOrder);
    expect(res.body.selections.map((s) => s.priority)).toEqual([1, 2, 3]);

    const db = await prisma.tfgSelection.findMany({
      where: { studentId },
      orderBy: { priority: 'asc' },
    });
    expect(db.map((s) => s.id)).toEqual(newOrder);
  });

  it('returns 403 when the user has already committed', async () => {
    await prisma.user.update({
      where: { id: studentId },
      data: { committed: true },
    });

    const res = await request(app)
      .patch('/api/selections/reorder')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ order: selectionIds });
    expect(res.status).toBe(403);

    await prisma.user.update({
      where: { id: studentId },
      data: { committed: false },
    });
  });
});
