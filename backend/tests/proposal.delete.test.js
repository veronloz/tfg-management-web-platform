const request = require('supertest');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const app = require('../src/app');

const prisma = new PrismaClient();

const login = async (email, password = 'Password1') => {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.token;
};

describe('DELETE /api/proposals/:id', () => {
  let ownerToken;
  let otherToken;
  let proposalId;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);

    const owner = await prisma.user.create({
      data: {
        firstName: 'Del',
        lastName: 'Owner',
        email: 'del.owner@uab.cat',
        passwordHash,
        niu: '7700001',
        role: 'STUDENT',
        mentionId: 1,
      },
    });

    await prisma.user.create({
      data: {
        firstName: 'Del',
        lastName: 'Other',
        email: 'del.other@uab.cat',
        passwordHash,
        niu: '7700002',
        role: 'STUDENT',
        mentionId: 1,
      },
    });

    ownerToken = await login('del.owner@uab.cat');
    otherToken = await login('del.other@uab.cat');

    const proposal = await prisma.proposal.create({
      data: {
        title: 'Proposal to delete',
        description: 'desc',
        academicYear: '2025-2026',
        maxSlots: 1,
        status: 'PENDING',
        mentionId: 1,
        creatorId: owner.id,
      },
    });
    proposalId = proposal.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 401 without token', async () => {
    const res = await request(app).delete(`/api/proposals/${proposalId}`);
    expect(res.status).toBe(401);
  });

  it('returns 404 for a non-existent proposal', async () => {
    const res = await request(app)
      .delete('/api/proposals/999999')
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(res.status).toBe(404);
  });

  it('returns 403 when non-owner tries to delete', async () => {
    const res = await request(app)
      .delete(`/api/proposals/${proposalId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(res.status).toBe(403);
  });

  it('owner deletes their proposal → 200 and record is gone', async () => {
    const res = await request(app)
      .delete(`/api/proposals/${proposalId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toBeTruthy();

    const db = await prisma.proposal.findUnique({ where: { id: proposalId } });
    expect(db).toBeNull();
  });
});
