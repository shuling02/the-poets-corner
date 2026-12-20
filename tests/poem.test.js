
require('dotenv').config();

process.env.NODE_ENV = 'test';

const request = require('supertest');
const mongoose = require('mongoose');
const os = require('os');

const app = require('../server/app');
const User = require('../server/models/User');
const Poet = require('../server/models/Poet');
const Poem = require('../server/models/Poem');
const Comment = require('../server/models/Comment');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_TEST_URI, {
    serverSelectionTimeoutMS: 10000,
    runtimeAdapters: {
      os: os
    }
  });
}, 15000);

afterEach(async () => {
  await Comment.deleteMany({});
  await Poem.deleteMany({});
  await Poet.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
});

// Helper: create an administrator and log in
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

// Helper: create a poet
const createPoet = async () => {
  return await Poet.create({
    name: 'William Shakespeare',
    biography: 'English playwright and poet.'
  });
};

// Helper: create a poem
const createPoem = async (authorId, title = 'Sonnet 18') => {
  return await Poem.create({
    title,
    author: authorId,
    content: 'Shall I compare thee to a summer’s day?',
    century: '16th Century'
  });
};

describe('Poem API', () => {

  test('GET /api/poems should retrieve all poems', async () => {
    const poet = await createPoet();

    await createPoem(poet._id, 'Sonnet 18');
    await createPoem(poet._id, 'Sonnet 116');

    const response = await request(app).get('/api/poems');

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0].title).toBe('Sonnet 116');
    expect(response.body[0].author.name).toBe('William Shakespeare');
  });

  test('GET /api/poems/:id should retrieve a single poem', async () => {
    const poet = await createPoet();
    const poem = await createPoem(poet._id);

    const response = await request(app)
      .get(`/api/poems/${poem._id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.title).toBe('Sonnet 18');
    expect(response.body.author.name).toBe('William Shakespeare');
  });

  test('GET /api/poems should filter poems by century, title, and author', async () => {
    const poet = await createPoet();

    await createPoem(poet._id, 'Sonnet 18');

    const otherPoet = await Poet.create({
      name: 'Emily Dickinson',
      biography: 'American poet.'
    });

    await Poem.create({
      title: 'Hope Is the Thing with Feathers',
      author: otherPoet._id,
      content: 'Hope is the thing with feathers.',
      century: '19th Century'
    });

    const centuryResponse = await request(app)
      .get('/api/poems?century=16th%20Century');

    expect(centuryResponse.body).toHaveLength(1);
    expect(centuryResponse.body[0].title).toBe('Sonnet 18');

    const titleResponse = await request(app)
      .get('/api/poems?title=sonnet');

    expect(titleResponse.body).toHaveLength(1);
    expect(titleResponse.body[0].title).toBe('Sonnet 18');

    const authorResponse = await request(app)
      .get(`/api/poems?author=${poet._id}`);

    expect(authorResponse.body).toHaveLength(1);
    expect(authorResponse.body[0].author.name)
      .toBe('William Shakespeare');
  });

  test('POST /api/poems should create a poem as an admin', async () => {
    const agent = await createAdminAgent();
    const poet = await createPoet();

    const response = await agent
      .post('/api/poems')
      .send({
        title: 'The Road Not Taken',
        content: 'Two roads diverged in a yellow wood.',
        author: poet._id.toString(),
        century: '20th Century'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe('Poem created successfully!');
    expect(response.body.poem.title).toBe('The Road Not Taken');
    expect(response.body.poem.author.name)
      .toBe('William Shakespeare');
  });

  test('POST /api/poems should reject an unauthenticated user', async () => {
    const poet = await createPoet();

    const response = await request(app)
      .post('/api/poems')
      .send({
        title: 'Test Poem',
        content: 'Test content.',
        author: poet._id.toString(),
        century: '20th Century'
      });

    expect(response.statusCode).toBe(401);
  });

  test('PUT /api/poems/:id should update a poem as an admin', async () => {
    const agent = await createAdminAgent();
    const poet = await createPoet();
    const poem = await createPoem(poet._id);

    const response = await agent
      .put(`/api/poems/${poem._id}`)
      .send({
        title: 'Updated Sonnet',
        content: 'Updated poem content.',
        author: poet._id.toString(),
        century: '16th Century'
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Poem updated successfully!');
    expect(response.body.poem.title).toBe('Updated Sonnet');

    const updatedPoem = await Poem.findById(poem._id);

    expect(updatedPoem.title).toBe('Updated Sonnet');
  });

  test('DELETE /api/poems/:id should delete a poem without comments', async () => {
    const agent = await createAdminAgent();
    const poet = await createPoet();
    const poem = await createPoem(poet._id);

    const response = await agent
      .delete(`/api/poems/${poem._id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Poem deleted successfully!');

    const deletedPoem = await Poem.findById(poem._id);

    expect(deletedPoem).toBeNull();
  });

  test('DELETE /api/poems/:id should prevent deletion when comments exist', async () => {
    const agent = await createAdminAgent();
    const poet = await createPoet();
    const poem = await createPoem(poet._id);

    const user = await User.create({
      username: 'commentuser',
      email: 'comment@example.com',
      password: 'password123'
    });

    await Comment.create({
      user: user._id,
      poem: poem._id,
      content: 'I love this poem!'
    });

    const response = await agent
      .delete(`/api/poems/${poem._id}`);

    expect(response.statusCode).toBe(409);

    expect(response.body.message).toBe(
      'This poem cannot be deleted because it has associated comments.'
    );

    const existingPoem = await Poem.findById(poem._id);

    expect(existingPoem).not.toBeNull();
  });

});
