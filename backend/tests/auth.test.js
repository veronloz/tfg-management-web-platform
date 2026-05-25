const request = require('supertest');
const app = require('../src/app');

describe('GET /api/auth/all-mentions', () => {
  it('returns 200 with all 4 mentions', async () => {
    const res = await request(app).get('/api/auth/all-mentions');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(4);
    expect(res.body[0]).toMatchObject({ id: expect.any(Number), name: expect.any(String) });
  });
});

describe('POST /api/auth/register', () => {
  it('returns 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@uab.cat' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('register.requireFields');
  });

  it('returns 400 when name contains numbers', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Ana123', lastName: 'Gomez',
        email: 'r1@uab.cat', password: 'Password1',
        niu: '9100001', role: 'STUDENT', mentionId: 1,
      });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('register.error.namesAllowed');
  });

  it('returns 400 when student email domain is not institutional', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Ana', lastName: 'Gomez',
        email: 'ana@gmail.com', password: 'Password1',
        niu: '9100002', role: 'STUDENT', mentionId: 1,
      });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('register.error.invalidEmail');
  });

  it('returns 400 when NIU is not 7 digits', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Ana', lastName: 'Gomez',
        email: 'r2@uab.cat', password: 'Password1',
        niu: '123', role: 'STUDENT', mentionId: 1,
      });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('register.error.niu');
  });

  it('returns 400 when password is too weak', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Ana', lastName: 'Gomez',
        email: 'r3@uab.cat', password: 'weak',
        niu: '9100003', role: 'STUDENT', mentionId: 1,
      });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('register.error.password');
  });

  it('returns 201 on successful student registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Nou', lastName: 'Estudiant',
        email: 'noustudent@uab.cat', password: 'Password1',
        niu: '9200001', role: 'STUDENT', mentionId: 1,
      });
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      firstName: 'Nou',
      lastName: 'Estudiant',
      email: 'noustudent@uab.cat',
      role: 'STUDENT',
    });
  });

  it('returns 409 when email already exists', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Altre', lastName: 'Estudiant',
        email: 'noustudent@uab.cat', password: 'Password1',
        niu: '9200002', role: 'STUDENT', mentionId: 1,
      });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('register.error.existingUser');
  });

  it('returns 409 when NIU already exists', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Altre', lastName: 'Estudiant',
        email: 'altre@uab.cat', password: 'Password1',
        niu: '9200001', role: 'STUDENT', mentionId: 1,
      });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('register.error.existingUser');
  });

  it('returns 201 on successful professor registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Nou', lastName: 'Professor',
        email: 'nouprof@autonoma.cat', password: 'Password1',
        niu: '9300001', role: 'PROFESSOR',
      });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('PROFESSOR');
  });
});

describe('POST /api/auth/login', () => {
  it('returns 400 when fields are missing', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'a@b.com' });
    expect(res.status).toBe(400);
  });

  it('returns 401 when user does not exist', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@uab.cat', password: 'Password1' });
    expect(res.status).toBe(401);
  });

  it('returns 401 when password is wrong', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'testcoord@autonoma.cat', password: 'WrongPass1' });
    expect(res.status).toBe(401);
  });

  it('returns 200 with token on valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'testcoord@autonoma.cat', password: 'Password1' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('testcoord@autonoma.cat');
  });

  it('ana@autonoma.cat puede loguearse con el password del seed', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ana@autonoma.cat', password: 'Password1' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toMatchObject({
      email: 'ana@autonoma.cat',
      role: 'STUDENT',
    });
  });
});
