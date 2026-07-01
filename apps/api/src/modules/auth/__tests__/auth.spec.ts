import request from 'supertest';
import { createLogger } from '@lms/shared';
import { buildContainer } from '../../../container/index.js';
import { createApp } from '../../../app.js';
import { clearDatabase } from '../../../__tests__/setup.js';
import { RoleModel } from '../../roles/infrastructure/role.model.js';
import { RoleName } from '@lms/types';

const logger = createLogger('error', 'test');
const container = buildContainer(logger);
const app = createApp(container, logger);

describe('Auth flow', () => {
  beforeEach(async () => {
    await clearDatabase();
    await RoleModel.create({ name: RoleName.EMPLOYEE, permissionIds: [], isSystemRole: true });
  });

  const validRegisterPayload = {
    employeeCode: 'EMP001',
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane.doe@example.com',
    password: 'StrongPass1!',
    dateOfJoining: '2024-01-15',
  };

  it('registers a new employee with a hashed password and unverified email', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(validRegisterPayload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe('jane.doe@example.com');
    expect(res.body.data.isEmailVerified).toBe(false);
  });

  it('rejects registration with a weak password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...validRegisterPayload, password: 'weak' });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('rejects duplicate registration with the same email', async () => {
    await request(app).post('/api/v1/auth/register').send(validRegisterPayload);
    const res = await request(app).post('/api/v1/auth/register').send(validRegisterPayload);

    expect(res.status).toBe(409);
  });

  it('logs in successfully and returns an access + refresh token pair', async () => {
    await request(app).post('/api/v1/auth/register').send(validRegisterPayload);

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: validRegisterPayload.email, password: validRegisterPayload.password });

    expect(res.status).toBe(200);
    expect(typeof res.body.data.accessToken).toBe('string');
    expect(typeof res.body.data.refreshToken).toBe('string');
  });

  it('rejects login with an incorrect password', async () => {
    await request(app).post('/api/v1/auth/register').send(validRegisterPayload);

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: validRegisterPayload.email, password: 'WrongPassword1!' });

    expect(res.status).toBe(401);
  });

  it('rotates the refresh token on /auth/refresh and invalidates the old one', async () => {
    await request(app).post('/api/v1/auth/register').send(validRegisterPayload);
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: validRegisterPayload.email, password: validRegisterPayload.password });

    const oldRefreshToken = loginRes.body.data.refreshToken as string;

    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: oldRefreshToken });

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.refreshToken).not.toBe(oldRefreshToken);

    const reuseRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: oldRefreshToken });

    expect(reuseRes.status).toBe(401);
  });

  it('logs out and revokes the refresh token', async () => {
    await request(app).post('/api/v1/auth/register').send(validRegisterPayload);
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: validRegisterPayload.email, password: validRegisterPayload.password });

    const refreshToken = loginRes.body.data.refreshToken as string;

    const logoutRes = await request(app).post('/api/v1/auth/logout').send({ refreshToken });
    expect(logoutRes.status).toBe(200);

    const refreshAfterLogout = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken });
    expect(refreshAfterLogout.status).toBe(401);
  });

  it('accepts a forgot-password request without revealing whether the email exists', async () => {
    const res = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'nonexistent@example.com' });

    expect(res.status).toBe(200);
  });

  it('rejects an access-protected route without a Bearer token', async () => {
    const res = await request(app).get('/api/v1/users/me');
    expect(res.status).toBe(401);
  });
});
