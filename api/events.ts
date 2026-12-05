import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getJSON, setJSON } from './_lib/store.js';
import { isAdmin } from './_lib/auth.js';
import { STATUSES, type ShowEvent, type EventStatus } from './_lib/types.js';

const KEY = 'lmw:events';
const text = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
class BadInput extends Error {}

function clean(e: Partial<ShowEvent>): ShowEvent {
  const date = text(e.date, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new BadInput('Every date needs a day picked in the calendar.');
  const title = text(e.title, 120);
  if (!title) throw new BadInput('Every date needs an event name.');
  return {
    id: text(e.id, 40) || Math.random().toString(36).slice(2, 10),
    title, date,
    time: text(e.time, 30),
    venue: text(e.venue, 120),
    city: text(e.city, 80),
    note: text(e.note, 300),
    status: STATUSES.includes(e.status as EventStatus) ? (e.status as EventStatus) : 'booked',
    visible: e.visible !== false,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const all = await getJSON<ShowEvent[]>(KEY, []);
      return res.status(200).json({ events: isAdmin(req) ? all : all.filter((e) => e.visible) });
    }
    if (req.method === 'PUT') {
      if (!isAdmin(req)) return res.status(401).json({ error: 'Please sign in again.' });
      const list = req.body?.events;
      if (!Array.isArray(list) || list.length > 500) return res.status(400).json({ error: 'Bad event list.' });
      const events = list.map(clean).sort((a, b) => a.date.localeCompare(b.date));
      await setJSON(KEY, events);
      return res.status(200).json({ events });
    }
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(err instanceof BadInput ? 400 : 500).json({ error: err instanceof Error ? err.message : 'Server error' });
  }
}
