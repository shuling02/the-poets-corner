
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

// Helper: create a user and log in
const createUserAgent = async () => {
  await User.create({
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123'
  });

  const agent = request.agent(app);

  await agent
    .post('/api/auth/login')
    .send({
      email: 'test@example.com',
      password: 'password123'
    });

  return agent;
};

// Helper: create a poem
const createTestPoem = async () => {
  const poet = await Poet.create({
    name: 'William Shakespeare',
    biography: 'English playwright and poet.'
  });

  return await Poem.create({
    title: 'Sonnet 18',
    content: 'Shall I compare thee to a summer’s day?',
    author: poet._id,
    century: '16th Century'
  });
};

describe('Comment API', () => {

  test('GET /api/comments should retrieve all comments', async () => {
    const user = await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });

    const poem = await createTestPoem();

    await Comment.create({
      user: user._id,
      poem: poem._id,
      content: 'I love this poem!'
    });

    const response = await request(app).get('/api/comments');

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].content).toBe('I love this poem!');
    expect(response.body[0].user.username).toBe('testuser');
    expect(response.body[0].poem.title).toBe('Sonnet 18');
  });

  test('POST /api/comments should submit a comment as a logged-in user', async () => {
    const agent = await createUserAgent();
    const poem = await createTestPoem();

    const response = await agent
      .post('/api/comments')
      .send({
        poemId: poem._id.toString(),
        content: 'This is a wonderful poem!'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe('Comment submitted successfully!');
    expect(response.body.comment.content).toBe(
      'This is a wonderful poem!'
    );
    expect(response.body.comment.user.username).toBe('testuser');
    expect(response.body.comment.poem.title).toBe('Sonnet 18');
  });

  test('POST /api/comments should reject an unauthenticated user', async () => {
    const response = await request(app)
      .post('/api/comments')
      .send({
        content: 'This is a comment.'
      });

    expect(response.statusCode).toBe(401);
  });

  test('POST /api/comments should reject empty comment content', async () => {
    const agent = await createUserAgent();

    const response = await agent
      .post('/api/comments')
      .send({
        content: '   '
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe('Please enter a comment.');
  });

  test('POST /api/comments should reject comments longer than 1000 characters', async () => {
    const agent = await createUserAgent();

    const response = await agent
      .post('/api/comments')
      .send({
        content: 'a'.repeat(1001)
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe(
      'Comment cannot exceed 1000 characters.'
    );
  });

  test('POST /api/comments should reject an invalid poem ID', async () => {
    const agent = await createUserAgent();

    const response = await agent
      .post('/api/comments')
      .send({
        poemId: 'invalid-id',
        content: 'This is a comment.'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe('Invalid poem ID.');
  });

  test('POST /api/comments should reject a poem that does not exist', async () => {
    const agent = await createUserAgent();
    const nonexistentPoemId = new mongoose.Types.ObjectId();

    const response = await agent
      .post('/api/comments')
      .send({
        poemId: nonexistentPoemId.toString(),
        content: 'This is a comment.'
      });

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe('Poem not found.');
  });

});
