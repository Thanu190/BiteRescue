const request = require('supertest');
const { createApp } = require('../src/app');

const app = createApp();

async function registerDonor(email = 'donor1@test.org') {
  const res = await request(app).post('/api/auth/register').send({
    role: 'DONOR',
    organizationName: 'Campus Canteen',
    organizationType: 'College canteen',
    contactPerson: 'Rohan',
    email,
    phone: '+91 98450 11111',
    password: 'Password123!',
  });
  return res.body;
}

async function registerNgo(email = 'ngo1@test.org') {
  const res = await request(app).post('/api/auth/register').send({
    role: 'NGO',
    organizationName: 'Seva Collective',
    contactPerson: 'Meera',
    email,
    phone: '+91 98450 22222',
    serviceArea: 'Indiranagar',
    password: 'Password123!',
  });
  return res.body;
}

function futureIso(hours) {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

describe('Food Listing Management API', () => {
  test('donor creates food listing and NGO browses available listings', async () => {
    const donor = await registerDonor();
    const ngo = await registerNgo();

    const createRes = await request(app)
      .post('/api/food')
      .set('Authorization', `Bearer ${donor.token}`)
      .send({
        foodName: 'Vegetable rice',
        category: 'Cooked meals',
        description: 'Freshly cooked vegetable pulao in steel trays.',
        quantity: 25,
        unit: 'Meals',
        pickupAddress: 'Block B Canteen, Richmond Town',
        locality: 'Richmond Town',
        availableFrom: futureIso(-0.5),
        availableUntil: futureIso(3),
        expiryDeadline: futureIso(4),
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.listing.foodName).toBe('Vegetable rice');
    expect(createRes.body.listing.status).toBe('Available');

    const browseRes = await request(app)
      .get('/api/food?onlyAvailableForNgo=true&locality=Richmond')
      .set('Authorization', `Bearer ${ngo.token}`);

    expect(browseRes.status).toBe(200);
    expect(browseRes.body.listings).toHaveLength(1);
    expect(browseRes.body.listings[0].donorName).toBe('Campus Canteen');
  });

  test('prevents unauthorized modification or deletion by another donor', async () => {
    const donor1 = await registerDonor('donor1@test.org');
    const donor2 = await registerDonor('donor2@test.org');

    const created = await request(app)
      .post('/api/food')
      .set('Authorization', `Bearer ${donor1.token}`)
      .send({
        foodName: 'Fresh bread',
        category: 'Bakery',
        description: 'Whole wheat loaves.',
        quantity: 40,
        unit: 'Packets',
        pickupAddress: '80 Feet Road, Koramangala',
        locality: 'Koramangala',
        availableFrom: futureIso(-1),
        availableUntil: futureIso(4),
        expiryDeadline: futureIso(8),
      });

    const foodId = created.body.listing.id;

    const editAttempt = await request(app)
      .put(`/api/food/${foodId}`)
      .set('Authorization', `Bearer ${donor2.token}`)
      .send({ quantity: 10 });
    expect(editAttempt.status).toBe(403);

    const deleteAttempt = await request(app)
      .delete(`/api/food/${foodId}`)
      .set('Authorization', `Bearer ${donor2.token}`);
    expect(deleteAttempt.status).toBe(403);

    const markUnavailable = await request(app)
      .patch(`/api/food/${foodId}/unavailable`)
      .set('Authorization', `Bearer ${donor1.token}`);
    expect(markUnavailable.status).toBe(200);
    expect(markUnavailable.body.listing.status).toBe('Unavailable');
  });
});
