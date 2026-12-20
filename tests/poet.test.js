
require('dotenv').config();

process.env.NODE_ENV = 'test';

const request = require('supertest');
const mongoose = require('mongoose');
const os = require('os');

const app = require('../server/app');
const User = require('../server/models/User');
const Poet = require('../server/models/Poet');
const Poem = require('../server/models/Poem');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_TEST_URI, {
    serverSelectionTimeoutMS: 10000,
    runtimeAdapters: {
      os: os
    }
  });
}, 15000);

afterEach(async () => {
  await Poem.deleteMany({});
  await Poet.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe('Poet API', () => {

  // Helper: create and log in an admin user
  const createAdminAgent = async () => {
    await User.create({
      username: 'adminuser',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin'
    });

    const agent = request.agent(app);

    await agent
      .post('/api/auth/login')
      .send({
        email: 'admin@example.com',
        password: 'password123'
      });

    return agent;
  };

  test('GET /api/poets should retrieve all poets', async () => {
    await Poet.create([
      {
        name: 'William Shakespeare',
        biography: 'English playwright and poet.'
      },
      {
        name: 'Emily Dickinson',
        biography: 'American poet.'
      }
    ]);

    const response = await request(app).get('/api/poets');

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0].name).toBe('Emily Dickinson');
  });

  test('GET /api/poets/:id should retrieve a single poet', async () => {
    const poet = await Poet.create({
      name: 'William Shakespeare',
      biography: 'English playwright and poet.'
    });

    const response = await request(app)
      .get(`/api/poets/${poet._id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.name).toBe('William Shakespeare');
  });

  test('POST /api/poets should create a poet as an admin', async () => {
    const agent = await createAdminAgent();

    const response = await agent
      .post('/api/poets')
      .send({
        name: 'Robert Frost',
        biography: 'American poet.',
        birthYear: 1874,
        deathYear: 1963,
        nationality: 'American'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe('Poet created successfully!');
    expect(response.body.poet.name).toBe('Robert Frost');
  });

  test('POST /api/poets should reject an unauthenticated user', async () => {
    const response = await request(app)
      .post('/api/poets')
      .send({
        name: 'Robert Frost',
        biography: 'American poet.'
      });

    expect(response.statusCode).toBe(401);
  });

  test('POST /api/poets should reject a regular user', async () => {
    await User.create({
      username: 'regularuser',
      email: 'user@example.com',
      password: 'password123'
    });

    const agent = request.agent(app);

    await agent
      .post('/api/auth/login')
      .send({
        email: 'user@example.com',
        password: 'password123'
      });

    const response = await agent
      .post('/api/poets')
      .send({
        name: 'Robert Frost',
        biography: 'American poet.'
      });

    expect(response.statusCode).toBe(403);
  });

  test('PUT /api/poets/:id should update a poet as an admin', async () => {
    const agent = await createAdminAgent();

    const poet = await Poet.create({
      name: 'Original Name',
      biography: 'Original biography.'
    });

    const response = await agent
      .put(`/api/poets/${poet._id}`)
      .send({
        name: 'Updated Name',
        biography: 'Updated biography.',
        nationality: 'American'
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.poet.name).toBe('Updated Name');

    const updatedPoet = await Poet.findById(poet._id);

    expect(updatedPoet.name).toBe('Updated Name');
  });

  test('DELETE /api/poets/:id should delete a poet without poems', async () => {
    const agent = await createAdminAgent();

    const poet = await Poet.create({
      name: 'Robert Frost',
      biography: 'American poet.'
    });

    const response = await agent
      .delete(`/api/poets/${poet._id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Poet deleted successfully!');

    const deletedPoet = await Poet.findById(poet._id);

    expect(deletedPoet).toBeNull();
  });

  test('DELETE /api/poets/:id should prevent deletion if poems exist', async () => {
    const agent = await createAdminAgent();

    const poet = await Poet.create({
      name: 'William Shakespeare',
      biography: 'English playwright and poet.'
    });

    await Poem.create({
      title: 'Sonnet 18',
      author: poet._id,
      content: 'Shall I compare thee to a summer’s day?',
      century: '16th Century'
    });

    const response = await agent
      .delete(`/api/poets/${poet._id}`);

    expect(response.statusCode).toBe(409);

    expect(response.body.message).toBe(
      'This poet cannot be deleted because they have associated poems.'
    );

    const existingPoet = await Poet.findById(poet._id);

    expect(existingPoet).not.toBeNull();
  });

});
