const request = require("supertest");
const bcrypt = require("bcrypt");
const { PrismaClient } = require("@prisma/client");
const app = require("../src/app");

const prisma = new PrismaClient();

const login = async (email, password = "Password1") => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password });
  return res.body.token;
};

const validPayload = (overrides = {}) => ({
  title: "Test proposal",
  description: "A valid description",
  mentionId: 1,
  academicYear: "2025-2026",
  ...overrides,
});

describe("POST /api/proposals", () => {
  let studentAToken;
  let studentCreateAId;
  let studentBToken;
  let studentCreateBId;
  let professorToken;
  let professorId;
  let coordinatorToken;
  let coordinatorId;
  let proposalId;

  beforeAll(async () => {
    // TODO: crear usuarios y datos necesarios
    const passwordHash = await bcrypt.hash("Password1", 10);

    const student_create_a = await prisma.user.create({
      data: {
        firstName: "Student",
        lastName: "A",
        email: "student_create_a@uab.cat",
        passwordHash,
        niu: "7300001",
        role: "STUDENT",
        mentionId: 1,
      },
    });
    studentCreateAId = student_create_a.id;

    const student_create_b = await prisma.user.create({
      data: {
        firstName: "Student",
        lastName: "B",
        email: "student_create_b@uab.cat",
        passwordHash,
        niu: "7300002",
        role: "STUDENT",
        mentionId: 1,
      },
    });
    studentCreateBId = student_create_b.id;

    studentAToken = await login("student_create_a@uab.cat");
    studentBToken = await login("student_create_b@uab.cat");
    professorToken = await login("testprof@autonoma.cat");

    const prof = await prisma.user.findUnique({
      where: { email: "testprof@autonoma.cat" },
    });
    professorId = prof.id;

    // Create open proposal for selection test
    const openProposal = await prisma.proposal.create({
      data: {
        title: "Proposal for selection test",
        description: "desc",
        academicYear: "2025-2026",
        maxSlots: 1,
        status: "OPEN_FOR_INSCRIPTION",
        mentionId: 1,
        creatorId: professorId,
        tutorId: professorId,
        offerCode: 99999,
      },
    });

    await prisma.tfgSelection.create({
      data: {
        studentId: studentCreateBId,
        proposalId: openProposal.id,
        priority: 1,
      },
    });

    coordinatorToken = await login("testcoord@autonoma.cat");
    const coor = await prisma.user.findUnique({
      where: { email: "testcoord@autonoma.cat" },
    });
    coordinatorId = coor.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // TODO: los tests
  it("returns 401 without token", async () => {
    const res = await request(app).post(`/api/proposals`).send(validPayload());
    expect(res.status).toBe(401);
  });

  it("returns 400 when required fields are missing", async () => {
    const res = await request(app)
      .post(`/api/proposals`)
      .set("Authorization", `Bearer ${studentAToken}`)
      .send({ title: "only title" });
    expect(res.status).toBe(400);
  });

  it("student creates the proposal, status is PENDING", async () => {
    const res = await request(app)
      .post(`/api/proposals`)
      .set("Authorization", `Bearer ${studentAToken}`)
      .send(validPayload());

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("PENDING");
    expect(res.body.creator.id).toBe(studentCreateAId);

    const db = await prisma.proposal.findUnique({
      where: { id: res.body.id },
    });
    expect(db.status).toBe("PENDING");
    expect(db.creatorId).toBe(studentCreateAId);
  });

  it("returns 409 when the student has an existing proposal", async () => {
    const res = await request(app)
      .post(`/api/proposals`)
      .set("Authorization", `Bearer ${studentAToken}`)
      .send(validPayload());
    expect(res.status).toBe(409);
  });

    it("returns 409 when the student has already selected a proposal", async () => {
    const res = await request(app)
      .post(`/api/proposals`)
      .set("Authorization", `Bearer ${studentBToken}`)
      .send(validPayload());
    expect(res.status).toBe(409);
  });

  it("profesor creates the proposal, status is OPEN_FOR_INSCRIPTION", async () => {
    const res = await request(app)
      .post(`/api/proposals`)
      .set("Authorization", `Bearer ${professorToken}`)
      .send(validPayload());

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("OPEN_FOR_INSCRIPTION");
    expect(res.body.creator.id).toBe(professorId);
    expect(res.body.tutor.id).toBe(professorId);

    const db = await prisma.proposal.findUnique({
      where: { id: res.body.id },
    });
    expect(db.status).toBe("OPEN_FOR_INSCRIPTION");
    expect(db.creatorId).toBe(professorId);
    expect(db.tutorId).toBe(professorId);
  });
  it("coordinator creates the proposal, status is OPEN_FOR_INSCRIPTION", async () => {
    const res = await request(app)
      .post(`/api/proposals`)
      .set("Authorization", `Bearer ${coordinatorToken}`)
      .send(validPayload());

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("OPEN_FOR_INSCRIPTION");
    expect(res.body.creator.id).toBe(coordinatorId);
    expect(res.body.tutor.id).toBe(coordinatorId);

    const db = await prisma.proposal.findUnique({
      where: { id: res.body.id },
    });
    expect(db.status).toBe("OPEN_FOR_INSCRIPTION");
    expect(db.creatorId).toBe(coordinatorId);
    expect(db.tutorId).toBe(coordinatorId);
  });
});
