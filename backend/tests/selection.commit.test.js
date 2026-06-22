const request = require('supertest');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const app = require('../src/app');

const prisma = new PrismaClient();

const login = async (email, password = 'Password1') => {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.token;
};

describe('POST /api/selections/commit + DELETE /api/selections/:id', () => {
  let uncommittedToken;
  let uncommittedId;
  let committedToken;
  let noSelToken;
  let deleteStudentToken;
  let deleteStudentId;
  let committedSelectionId;
  let deleteSelectionId;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);
    const prof = await prisma.user.findUnique({ where: { email: 'testprof@autonoma.cat' } });

    // Student with 1 selection, not committed yet
    const uncommitted = await prisma.user.create({
      data: {
        firstName: 'Commit',
        lastName: 'Uncommitted',
        email: 'commit.uncommitted@uab.cat',
        passwordHash,
        niu: '7900001',
        role: 'STUDENT',
        mentionId: 1,
      },
    });
    uncommittedId = uncommitted.id;

    // Student already committed (pre-seeded)
    const committed = await prisma.user.create({
      data: {
        firstName: 'Commit',
        lastName: 'Committed',
        email: 'commit.committed@uab.cat',
        passwordHash,
        niu: '7900002',
        role: 'STUDENT',
        mentionId: 1,
        committed: true,
      },
    });

    // Student with no selections
    const noSel = await prisma.user.create({
      data: {
        firstName: 'No',
        lastName: 'Selections',
        email: 'commit.nosel@uab.cat',
        passwordHash,
        niu: '7900003',
        role: 'STUDENT',
        mentionId: 1,
      },
    });

    // Student for DELETE tests (not committed)
    const deleteStudent = await prisma.user.create({
      data: {
        firstName: 'Del',
        lastName: 'Selection',
        email: 'commit.delsel@uab.cat',
        passwordHash,
        niu: '7900004',
        role: 'STUDENT',
        mentionId: 1,
      },
    });
    deleteStudentId = deleteStudent.id;

    uncommittedToken = await login('commit.uncommitted@uab.cat');
    committedToken = await login('commit.committed@uab.cat');
    noSelToken = await login('commit.nosel@uab.cat');
    deleteStudentToken = await login('commit.delsel@uab.cat');

    const proposal1 = await prisma.proposal.create({
      data: {
        title: 'Commit proposal 1',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 3,
        status: 'OPEN_FOR_INSCRIPTION',
        mentionId: 1,
        creatorId: prof.id,
        tutorId: prof.id,
      },
    });

    const proposal2 = await prisma.proposal.create({
      data: {
        title: 'Commit proposal 2',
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
      data: { studentId: uncommittedId, proposalId: proposal1.id, priority: 1 },
    });

    // Selection for the committed student (to test DELETE forbidden)
    const committedSel = await prisma.tfgSelection.create({
      data: { studentId: committed.id, proposalId: proposal1.id, priority: 1 },
    });
    committedSelectionId = committedSel.id;

    // Selection for deleteStudent (to test DELETE allowed)
    const deleteSel = await prisma.tfgSelection.create({
      data: { studentId: deleteStudentId, proposalId: proposal2.id, priority: 1 },
    });
    deleteSelectionId = deleteSel.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 400 when committing with no selections', async () => {
    const res = await request(app)
      .post('/api/selections/commit')
      .set('Authorization', `Bearer ${noSelToken}`);
    expect(res.status).toBe(400);
  });

  it('commits selections successfully → 200 with committed=true', async () => {
    const res = await request(app)
      .post('/api/selections/commit')
      .set('Authorization', `Bearer ${uncommittedToken}`);
    expect(res.status).toBe(200);
    expect(res.body.committed).toBe(true);

    const db = await prisma.user.findUnique({ where: { id: uncommittedId } });
    expect(db.committed).toBe(true);
  });

  it('returns 400 on double commit', async () => {
    const res = await request(app)
      .post('/api/selections/commit')
      .set('Authorization', `Bearer ${uncommittedToken}`);
    expect(res.status).toBe(400);
  });

  it('DELETE non-committed selection → 204 and record is removed', async () => {
    const res = await request(app)
      .delete(`/api/selections/${deleteSelectionId}`)
      .set('Authorization', `Bearer ${deleteStudentToken}`);
    expect(res.status).toBe(204);

    const db = await prisma.tfgSelection.findUnique({ where: { id: deleteSelectionId } });
    expect(db).toBeNull();
  });

  it('DELETE selection when committed → 403', async () => {
    const res = await request(app)
      .delete(`/api/selections/${committedSelectionId}`)
      .set('Authorization', `Bearer ${committedToken}`);
    expect(res.status).toBe(403);
  });
});
