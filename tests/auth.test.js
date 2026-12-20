
require('dotenv').config();

process.env.NODE_ENV = 'test';

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server/app');
const User = require('../server/models/User');
const os = require('os');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_TEST_URI, {
    serverSelectionTimeoutMS: 10000,
    runtimeAdapters: {
      os: os
    }
  });
}, 15000);

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe('Authentication API', () => {

  test('POST /api/auth/register should create a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe('Registration successful!');
    expect(response.body.user.username).toBe('testuser');
    expect(response.body.user.email).toBe('test@example.com');

    const savedUser = await User.findOne({
      email: 'test@example.com'
    });

    expect(savedUser).not.toBeNull();
    expect(savedUser.password).not.toBe('password123');
  });

  test('POST /api/auth/register should reject duplicate email', async () => {
    await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'anotheruser',
        email: 'test@example.com',
        password: 'password123'
      });

    expect(response.statusCode).toBe(409);
  });

  test('POST /api/auth/register should reject a short password', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test@example.com',
        password: '123'
      });

    expect(response.statusCode).toBe(400);
  });

  test('Login, session check, and logout should work', async () => {
    await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });

    const agent = request.agent(app);

    // Login
    const loginResponse = await agent
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });

    expect(loginResponse.statusCode).toBe(200);
    expect(loginResponse.body.message).toBe('Login successful!');

    // Check login session
    const meResponse = await agent.get('/api/auth/me');

    expect(meResponse.statusCode).toBe(200);
    expect(meResponse.body.user.username).toBe('testuser');
    expect(meResponse.body.user.role).toBe('user');

    // Logout
    const logoutResponse = await agent.post('/api/auth/logout');

    expect(logoutResponse.statusCode).toBe(200);

    // Verify session was destroyed
    const afterLogoutResponse = await agent.get('/api/auth/me');

    expect(afterLogoutResponse.statusCode).toBe(401);
  });

  test('POST /api/auth/login should reject an incorrect password', async () => {
    await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'wrongpassword'
      });

    expect(response.statusCode).toBe(401);
  });

});
