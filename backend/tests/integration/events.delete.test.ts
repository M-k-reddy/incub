import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { bearerFor } from '../helpers/auth';
import { disconnectDb, resetDb } from '../helpers/db';
import { createEvent } from '../helpers/factories';

const adminAuth = () => bearerFor('admin-1', 'ADMIN');

describe('DELETE /api/events/:id', () => {
  beforeEach(resetDb);
  afterAll(disconnectDb);

  it('deletes the event and responds 204 with no body', async () => {
    const event = await createEvent();

    const res = await request(app).delete(`/api/events/${event.id}`).set('Authorization', adminAuth());

    expect(res.status).toBe(204);
    expect(res.text).toBe('');
    expect(await prisma.event.findUnique({ where: { id: event.id } })).toBeNull();
  });

  it('responds 404 when the event does not exist', async () => {
    const res = await request(app)
      .delete('/api/events/00000000-0000-0000-0000-000000000000')
      .set('Authorization', adminAuth());

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  it('responds 403 when a USER tries to delete an event, and keeps it', async () => {
    const event = await createEvent();

    const res = await request(app).delete(`/api/events/${event.id}`).set('Authorization', bearerFor('user-1', 'USER'));

    expect(res.status).toBe(403);
    expect(await prisma.event.findUnique({ where: { id: event.id } })).not.toBeNull();
  });
});
