const request = require('supertest');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const authRoutes = require('../src/routes/auth');
const profileRoutes = require('../src/routes/profile');
const logger = require('../src/middleware/logger');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(logger);
app.use('/api/auth', authRoutes);
app.use('/api', profileRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Secure Authentication API', version: '1.0.0', status: 'running' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error.' });
});

let userToken = null;
let testEmail = `test_${Date.now()}@example.com`;

describe('Root & Health', () => {
  test('GET / should return API info', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Secure Authentication API');
    expect(res.body.status).toBe('running');
  });

  test('GET /health should return ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });
});

describe('POST /api/auth/register', () => {
  test('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: testEmail, password: 'securePass123' });
    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Registration successful.');
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(testEmail);
    userToken = res.body.token;
  });

  test('should reject duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: testEmail, password: 'securePass123' });
    expect(res.status).toBe(409);
    expect(res.body.error).toContain('already exists');
  });

  test('should reject missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test' });
    expect(res.status).toBe(400);
  });

  test('should reject weak password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'weak@example.com', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('at least 8 characters');
  });

  test('should reject invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'notanemail', password: 'securePass123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Invalid email');
  });

  test('should reject short name', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'short@example.com', password: 'securePass123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('at least 2 characters');
  });
});

describe('POST /api/auth/login', () => {
  test('should login with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: 'securePass123' });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Login successful.');
    expect(res.body.token).toBeDefined();
    userToken = res.body.token;
  });

  test('should reject wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: 'wrongpassword' });
    expect(res.status).toBe(401);
    expect(res.body.error).toContain('Invalid email or password');
  });

  test('should reject non-existent email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'securePass123' });
    expect(res.status).toBe(401);
    expect(res.body.error).toContain('Invalid email or password');
  });

  test('should reject missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/profile', () => {
  test('should return profile with valid token', async () => {
    const res = await request(app)
      .get('/api/profile')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe(testEmail);
  });

  test('should reject without token', async () => {
    const res = await request(app).get('/api/profile');
    expect(res.status).toBe(401);
    expect(res.body.error).toContain('No token');
  });

  test('should reject with invalid token', async () => {
    const res = await request(app)
      .get('/api/profile')
      .set('Authorization', 'Bearer invalidtoken123');
    expect(res.status).toBe(401);
    expect(res.body.error).toContain('Token invalid');
  });

  test('should reject with malformed header', async () => {
    const res = await request(app)
      .get('/api/profile')
      .set('Authorization', 'Token something');
    expect(res.status).toBe(401);
    expect(res.body.error).toContain('Invalid token format');
  });
});

describe('PUT /api/profile', () => {
  test('should update name', async () => {
    const res = await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Updated User' });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Profile updated.');
    expect(res.body.user.name).toBe('Updated User');
  });

  test('should update email', async () => {
    const newEmail = `updated_${Date.now()}@example.com`;
    const res = await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ email: newEmail });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(newEmail);
    testEmail = newEmail;
  });

  test('should reject empty update', async () => {
    const res = await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${userToken}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Provide name or email');
  });

  test('should reject invalid email', async () => {
    const res = await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ email: 'bademail' });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Invalid email');
  });

  test('should reject short name', async () => {
    const res = await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'X' });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('at least 2 characters');
  });

  test('should reject without token', async () => {
    const res = await request(app)
      .put('/api/profile')
      .send({ name: 'No Auth' });
    expect(res.status).toBe(401);
  });
});
