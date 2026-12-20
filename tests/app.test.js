require('dotenv').config();

process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../server/app');

afterAll(async () => {
  if (app.locals.sessionStore) {
    await app.locals.sessionStore.close();
  }
});

describe("The Poet's Corner API", () => {
  test('GET /api should return the welcome message', async () => {
    const response = await request(app).get('/api');

    expect(response.statusCode).toBe(200);

    expect(response.body.message).toBe(
      "Welcome to The Poet's Corner API!"
    );
  });
});
