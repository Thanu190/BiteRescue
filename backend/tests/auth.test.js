const request = require('supertest');
const { createApp } = require('../src/app');
const { User } = require('../src/models/User');

const app = createApp();

const donorPayload = {
  role: 'DONOR',
  organizationName: 'Green Leaf Kitchen',
  organizationType: 'Restaurant',
  contactPerson: 'Ananya Rao',
  email: 'ananya@greenleaf.test',
  phone: '+91 98450 23140',
  password: 'Password123!',
};

const ngoPayload = {
  role: 'NGO',
  organizationName: 'Hope Community Foundation',
  contactPerson: 'Vikram Deshmukh',
  email: 'vikram@hope.test',
  phone: '+91 98861 44920',
  serviceArea: 'Indiranagar, Domlur',
  registrationNumber: 'KA/BLR/NGO/2021/04892',
  password: 'Password123!',
};

describe('Authentication & Authorization API', () => {
  test('registers a new donor and hashes password', async () => {
    const res = await request(app).post('/api/auth/register').send(donorPayload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.role).toBe('DONOR');
    expect(res.body.user.passwordHash).toBeUndefined();

    const dbUser = await User.findOne({ email: donorPayload.email }).select('+passwordHash');
    expect(dbUser).not.toBeNull();
    expect(dbUser.passwordHash).not.toBe(donorPayload.password);
  });

  test('registers a new NGO with service area', async () => {
    const res = await request(app).post('/api/auth/register').send(ngoPayload);
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('NGO');
    expect(res.body.user.serviceArea).toBe('Indiranagar, Domlur');
  });

  test('rejects duplicate email registration', async () => {
    await request(app).post('/api/auth/register').send(donorPayload);
    const dupRes = await request(app).post('/api/auth/register').send(donorPayload);
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.success).toBe(false);
  });

  test('logs in with valid credentials and rejects invalid credentials', async () => {
    await request(app).post('/api/auth/register').send(donorPayload);

    const badRes = await request(app).post('/api/auth/login').send({
      email: donorPayload.email,
      password: 'WrongPassword1',
    });
    expect(badRes.status).toBe(401);

    const okRes = await request(app).post('/api/auth/login').send({
      email: donorPayload.email,
      password: donorPayload.password,
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.token).toBeTruthy();
    expect(okRes.body.user.email).toBe(donorPayload.email);
  });

  test('blocks unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('enforces role-based authorization between donor and NGO routes', async () => {
    const donorRes = await request(app).post('/api/auth/register').send(donorPayload);
    const ngoRes = await request(app).post('/api/auth/register').send(ngoPayload);

    // NGO cannot access donor-only endpoints
    const ngoCreateFood = await request(app)
      .post('/api/food')
      .set('Authorization', `Bearer ${ngoRes.body.token}`)
      .send({ foodName: 'Rice' });
    expect(ngoCreateFood.status).toBe(403);

    const ngoDonorDash = await request(app)
      .get('/api/dashboard/donor')
      .set('Authorization', `Bearer ${ngoRes.body.token}`);
    expect(ngoDonorDash.status).toBe(403);

    // Donor cannot access NGO-only endpoints
    const donorReqFood = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${donorRes.body.token}`)
      .send({ foodId: '507f1f77bcf86cd799439011', requestedQuantity: 5, contactPerson: 'A', contactPhone: '9845000000' });
    expect(donorReqFood.status).toBe(403);

    const donorNgoDash = await request(app)
      .get('/api/dashboard/ngo')
      .set('Authorization', `Bearer ${donorRes.body.token}`);
    expect(donorNgoDash.status).toBe(403);
  });

  test('updates organization profile without allowing role escalation', async () => {
    const donorRes = await request(app).post('/api/auth/register').send(donorPayload);
    const updateRes = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${donorRes.body.token}`)
      .send({
        organizationName: 'Green Leaf Kitchen Updated',
        role: 'NGO',
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.user.organizationName).toBe('Green Leaf Kitchen Updated');
    expect(updateRes.body.user.role).toBe('DONOR');
  });
});
