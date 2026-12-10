const request = require('supertest');
const { createApp } = require('../src/app');
const { FoodListing } = require('../src/models/FoodListing');

const app = createApp();

const futureIso = (h) => new Date(Date.now() + h * 3600 * 1000).toISOString();
const pastIso = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();

async function setupActorsAndFood() {
  const donorRes = await request(app).post('/api/auth/register').send({
    role: 'DONOR',
    organizationName: 'Green Leaf Kitchen',
    organizationType: 'Restaurant',
    contactPerson: 'Ananya',
    email: 'donor@foodloop.test',
    phone: '+91 98450 23140',
    password: 'Password123!',
  });

  const ngoRes = await request(app).post('/api/auth/register').send({
    role: 'NGO',
    organizationName: 'Hope Community Foundation',
    contactPerson: 'Vikram',
    email: 'ngo@foodloop.test',
    phone: '+91 98861 44920',
    serviceArea: 'Indiranagar',
    password: 'Password123!',
  });

  const foodRes = await request(app)
    .post('/api/food')
    .set('Authorization', `Bearer ${donorRes.body.token}`)
    .send({
      foodName: 'Packed lunch meals',
      category: 'Cooked meals',
      description: 'Sealed compostable lunch boxes.',
      quantity: 30,
      unit: 'Meals',
      pickupAddress: '42, 12th Main, Indiranagar',
      locality: 'Indiranagar',
      availableFrom: futureIso(-0.5),
      availableUntil: futureIso(3),
      expiryDeadline: futureIso(4),
    });

  return {
    donorToken: donorRes.body.token,
    ngoToken: ngoRes.body.token,
    food: foodRes.body.listing,
  };
}

describe('Pickup Request Workflow, Status Transitions & Dashboards', () => {
  test('completes full lifecycle: PENDING -> APPROVED -> PICKED_UP -> COMPLETED', async () => {
    const { donorToken, ngoToken, food } = await setupActorsAndFood();

    // NGO creates pickup request
    const reqRes = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        foodId: food.id,
        requestedQuantity: 20,
        contactPerson: 'Vikram',
        contactPhone: '+91 98861 44920',
        pickupNotes: 'Van arriving at 3:30 PM',
      });

    expect(reqRes.status).toBe(201);
    expect(reqRes.body.request.status).toBe('PENDING');
    const requestId = reqRes.body.request.id;

    // Donor receives notification
    const donorNotifs = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${donorToken}`);
    expect(donorNotifs.status).toBe(200);
    expect(donorNotifs.body.notifications.length).toBeGreaterThanOrEqual(1);

    // Donor approves request
    const approveRes = await request(app)
      .patch(`/api/requests/${requestId}/approve`)
      .set('Authorization', `Bearer ${donorToken}`);
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.request.status).toBe('APPROVED');

    // NGO marks picked up
    const pickedRes = await request(app)
      .patch(`/api/requests/${requestId}/status`)
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({ status: 'PICKED_UP' });
    expect(pickedRes.status).toBe(200);
    expect(pickedRes.body.request.status).toBe('PICKED_UP');

    // NGO confirms completed
    const completedRes = await request(app)
      .patch(`/api/requests/${requestId}/status`)
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({ status: 'COMPLETED' });
    expect(completedRes.status).toBe(200);
    expect(completedRes.body.request.status).toBe('COMPLETED');

    // Cannot approve or cancel a completed request
    const invalidApprove = await request(app)
      .patch(`/api/requests/${requestId}/approve`)
      .set('Authorization', `Bearer ${donorToken}`);
    expect(invalidApprove.status).toBe(400);

    const invalidCancel = await request(app)
      .patch(`/api/requests/${requestId}/cancel`)
      .set('Authorization', `Bearer ${ngoToken}`);
    expect(invalidCancel.status).toBe(400);

    // Dashboard & history reflect database state
    const donorDash = await request(app)
      .get('/api/dashboard/donor')
      .set('Authorization', `Bearer ${donorToken}`);
    expect(donorDash.status).toBe(200);
    expect(donorDash.body.summary.completedDonationsCount).toBe(1);

    const ngoHistory = await request(app)
      .get('/api/requests/history')
      .set('Authorization', `Bearer ${ngoToken}`);
    expect(ngoHistory.status).toBe(200);
    expect(ngoHistory.body.history).toHaveLength(1);
    expect(ngoHistory.body.history[0].status).toBe('Completed');
  });

  test('rejects pickup request and prevents re-approval', async () => {
    const { donorToken, ngoToken, food } = await setupActorsAndFood();

    const reqRes = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        foodId: food.id,
        requestedQuantity: 10,
        contactPerson: 'Vikram',
        contactPhone: '+91 98861 44920',
      });
    const requestId = reqRes.body.request.id;

    const rejectRes = await request(app)
      .patch(`/api/requests/${requestId}/reject`)
      .set('Authorization', `Bearer ${donorToken}`);
    expect(rejectRes.status).toBe(200);
    expect(rejectRes.body.request.status).toBe('REJECTED');

    const reApprove = await request(app)
      .patch(`/api/requests/${requestId}/approve`)
      .set('Authorization', `Bearer ${donorToken}`);
    expect(reApprove.status).toBe(400);
  });

  test('blocks pickup requests for expired listings and excessive quantities', async () => {
    const { ngoToken, food } = await setupActorsAndFood();

    // Excessive quantity rejected
    const tooMuch = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        foodId: food.id,
        requestedQuantity: 99,
        contactPerson: 'Vikram',
        contactPhone: '+91 98861 44920',
      });
    expect(tooMuch.status).toBe(400);

    // Expire listing in DB and verify request is blocked
    await FoodListing.findByIdAndUpdate(food.id, {
      expiryDeadline: pastIso(2),
    });

    const expiredAttempt = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        foodId: food.id,
        requestedQuantity: 10,
        contactPerson: 'Vikram',
        contactPhone: '+91 98861 44920',
      });
    expect(expiredAttempt.status).toBe(400);
  });
});
