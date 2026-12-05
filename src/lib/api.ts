import type { ShowEvent, EventStatus } from '../../api/_lib/types';

export type { ShowEvent, EventStatus };

export class AuthError extends Error {}
export class FieldError extends Error { constructor(msg: string, public field?: string) { super(msg); } }

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...init });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/api/auth') throw new AuthError(data.error ?? 'Please sign in again.');
  if (!res.ok) throw new FieldError(data.error ?? 'Something went wrong. Please try again.', data.field);
  return data as T;
}

export const api = {
  events: () => call<{ events: ShowEvent[] }>('/api/events').then((d) => d.events),
  saveEvents: (events: ShowEvent[]) => call<{ events: ShowEvent[] }>('/api/events', { method: 'PUT', body: JSON.stringify({ events }) }).then((d) => d.events),
  session: () => call<{ admin: boolean }>('/api/auth').then((d) => d.admin),
  login: (password: string) => call('/api/auth', { method: 'POST', body: JSON.stringify({ password }) }),
  logout: () => call('/api/auth', { method: 'DELETE' }),
};

/* The manager thinks in three words: coming up, happening now, done. */
export const STATUS_LABEL: Record<EventStatus, string> = { booked: 'Upcoming', 'in-progress': 'Ongoing', completed: 'Done' };
