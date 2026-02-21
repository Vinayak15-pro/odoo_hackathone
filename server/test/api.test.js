// Basic Jest test for FleetFlow backend
import request from 'supertest';
import app from '../index.js';

describe('FleetFlow API', () => {
  it('GET /api/vehicles should return vehicles', async () => {
    const res = await request(app).get('/api/vehicles');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
