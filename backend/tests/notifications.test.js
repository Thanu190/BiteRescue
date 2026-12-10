const request = require('supertest');
const { createApp } = require('../src/app');

const app = createApp();
const futureIso = (h) => new Date(Date.now() + h * 3600 * 1000).toISOString();

describe('Notifications & Draft Listing Workflow', () => {
  test('marks individual and all notifications as read', async () => {
    const donor = await request(app).post('/api/auth/register').send({
      role: 'DONOR',
      organizationName: 'Bakery House',
      organizationType: 'Bakery',
      contactPerson: 'Kavya',
      email: 'kavya@bakery.test',
      phone: '+91 97410 61205',
      password: 'Password123!',
    });

    const ngo = await request(app).post('/api/auth/register').send({
      role: 'NGO',
      organizationName: 'Care Foundation',
      contactPerson: 'Arjun',
      email: 'arjun@care.test',
      phone: '+91 98455 11209',
      serviceArea: 'Koramangala',
      password: 'Password123!',
    });

    const draftRes = await request(app)
      .post('/api/food')
      .set('Authorization', `Bearer ${donor.body.token}`)
      .send({
        foodName: 'Morning bread loaves',
        isDraft: true,
      });
    expect(draftRes.status).toBe(201);
    expect(draftRes.body.listing.status).toBe('Draft');

    // Publish draft
    const publishRes = await request(app)
      .put(`/api/food/${draftRes.body.listing.id}`)
      .set('Authorization', `Bearer ${donor.body.token}`)
      .send({
        category: 'Bakery',
        description: 'Freshly baked loaves.',
        quantity: 15,
        unit: 'Packets',
        pickupAddress: '9, 80 Feet Road',
        locality: 'Koramangala',
        availableFrom: futureIso(-0.5),
        availableUntil: futureIso(3),
        expiryDeadline: futureIso(6),
        status: 'Available',
      });
    expect(publishRes.status).toBe(200);
    expect(publishRes.body.listing.status).toBe('Available');

    // NGO requests pickup -> creates donor notification
    await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${ngo.body.token}`)
      .send({
        foodId: draftRes.body.listing.id,
        requestedQuantity: 10,
        contactPerson: 'Arjun',
        contactPhone: '+91 98455 11209',
      });

    const listNotifs = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${donor.body.token}`);
    expect(listNotifs.status).toBe(200);
    expect(listNotifs.body.notifications).toHaveLength(1);
    expect(listNotifs.body.notifications[0].read).toBe(false);

    const notifId = listNotifs.body.notifications[0].id;
    const readOne = await request(app)
      .patch(`/api/notifications/${notifId}/read`)
      .set('Authorization', `Bearer ${donor.body.token}`);
    expect(readOne.status).toBe(200);
    expect(readOne.body.notification.read).toBe(true);

    const readAll = await request(app)
      .patch('/api/notifications/read-all')
      .set('Authorization', `Bearer ${donor.body.token}`);
    expect(readAll.status).toBe(200);
    expect(readAll.body.updated).toBe(true);
  });
});
