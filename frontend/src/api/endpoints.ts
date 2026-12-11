import type { ApiClient } from './client';
import type { Booking, EventFilters, EventInput, EventItem, EventUpdate, User } from './types';

/** Typed wrappers over the REST routes; each maps 1:1 to a backend endpoint. */
export function createEndpoints(api: ApiClient) {
  return {
    register: (input: { name: string; email: string; password: string }) =>
      api.post<{ user: User }>('/auth/register', input).then((r) => r.user),
    login: (input: { email: string; password: string }) => api.post<{ token: string; user: User }>('/auth/login', input),

    listEvents: () => api.get<{ events: EventItem[] }>('/events').then((r) => r.events),
    searchEvents: (filters: EventFilters) => api.get<{ events: EventItem[] }>('/events/search', filters).then((r) => r.events),
    createEvent: (input: EventInput) => api.post<{ event: EventItem }>('/events', input).then((r) => r.event),
    updateEvent: (id: string, input: EventUpdate) => api.put<{ event: EventItem }>(`/events/${id}`, input).then((r) => r.event),
    deleteEvent: (id: string) => api.del(`/events/${id}`),
    addSeats: (id: string, seats: number) => api.post<{ event: EventItem }>(`/events/${id}/add-seats`, { seats }).then((r) => r.event),

    bookEvent: (id: string, tickets: number) => api.post<{ booking: Booking }>(`/events/${id}/book`, { tickets }).then((r) => r.booking),
    myBookings: () => api.get<{ bookings: Booking[] }>('/bookings/me').then((r) => r.bookings),
    cancelBooking: (id: string) => api.post<{ booking: Booking }>(`/bookings/${id}/cancel`).then((r) => r.booking),
  };
}

export type Endpoints = ReturnType<typeof createEndpoints>;
