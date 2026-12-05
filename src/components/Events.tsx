import { useEffect, useRef, useState } from 'react';
import { api, STATUS_LABEL, type ShowEvent, type EventStatus } from '../lib/api';
import { useRise } from '../lib/motion';
import './Events.css';

const ORDER: EventStatus[] = ['in-progress', 'booked', 'completed'];
const EMPTY: Record<EventStatus, string> = {
  'in-progress': 'Nothing on stage right now.',
  booked: 'New dates are being confirmed. They will appear here as soon as they are set.',
  completed: 'Past performances will be listed here.',
};

const parts = (iso: string) => {
  const d = new Date(iso + 'T00:00:00');
  return {
    day: d.toLocaleDateString('en-GB', { day: 'numeric' }),
    month: d.toLocaleDateString('en-GB', { month: 'short' }),
    year: d.getFullYear(),
    week: d.toLocaleDateString('en-GB', { weekday: 'long' }),
  };
};

export default function Events() {
  const root = useRef<HTMLElement>(null);
  const [events, setEvents] = useState<ShowEvent[] | null>(null);
  const [tab, setTab] = useState<EventStatus>('booked');
  useRise(root);

  useEffect(() => {
    api.events()
      .then((list) => {
        setEvents(list);
        if (list.some((e) => e.status === 'in-progress')) setTab('in-progress');
      })
      .catch(() => setEvents([]));
  }, []);

  const rows = (events ?? [])
    .filter((e) => e.status === tab)
    .sort((a, b) => (tab === 'completed' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  const count = (s: EventStatus) => (events ?? []).filter((e) => e.status === s).length;

  return (
    <section id="events" className="chapter events" data-theme="forest" ref={root} aria-labelledby="events-title">
      <div className="ev-head">
        <h2 id="events-title" className="head" data-rise>Where he plays next</h2>
        <p className="lead" data-rise>Concerts, festivals and celebrations, kept up to date by his manager.</p>
      </div>

      <div className="ev-tabs" role="tablist" aria-label="Performances" data-rise>
        {ORDER.map((s) => (
          <button key={s} role="tab" id={`tab-${s}`} aria-selected={tab === s} aria-controls="ev-panel" onClick={() => setTab(s)}>
            {STATUS_LABEL[s]} <span>{events ? count(s) : ''}</span>
          </button>
        ))}
      </div>

      <div id="ev-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="ev-panel" aria-busy={events === null}>
        {events === null ? (
          <p className="ev-empty">Loading the calendar…</p>
        ) : rows.length === 0 ? (
          <p className="ev-empty">{EMPTY[tab]}</p>
        ) : (
          <ul className="ev-list">
            {rows.map((e) => {
              const d = parts(e.date);
              return (
                <li key={e.id} className={`ev-row st-${e.status}`}>
                  <p className="ev-date"><span className="ev-day">{d.day}</span><span className="small">{d.month} {d.year}<br />{d.week}</span></p>
                  <div className="ev-what">
                    <h3>{e.title}</h3>
                    <p>{[e.venue, e.city].filter(Boolean).join(', ')}</p>
                    {e.note && <p className="small ev-note">{e.note}</p>}
                  </div>
                  <p className="ev-meta small">
                    {e.status === 'in-progress' && <span className="ev-live">On now</span>}
                    {e.time && <span>{e.time}</span>}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
