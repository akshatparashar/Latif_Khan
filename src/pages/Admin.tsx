import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { api, AuthError, STATUS_LABEL, type ShowEvent, type EventStatus } from '../lib/api';
import { Mark } from '../components/Logo';
import './Admin.css';

type Filter = 'all' | EventStatus;
const STATUSES: EventStatus[] = ['booked', 'in-progress', 'completed'];
const HINT: Record<EventStatus, string> = { booked: 'Confirmed, still to come', 'in-progress': 'Happening right now', completed: 'Already performed' };
const blank = (): ShowEvent => ({ id: '', title: '', date: '', time: '', venue: '', city: '', note: '', status: 'booked', visible: true });
const day = (iso: string) => new Date(iso + 'T00:00:00');
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const daysFrom = (iso: string) => Math.round((day(iso).getTime() - today().getTime()) / 86400000);
const monthKey = (iso: string) => day(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

/* ───────── icons: one stroke weight, drawn for this panel ───────── */
const I = {
  cal: <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />,
  live: <><circle cx="12" cy="12" r="3" /><path d="M6.3 6.3a8 8 0 0 0 0 11.4M17.7 6.3a8 8 0 0 1 0 11.4" /></>,
  done: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
  pin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.8" /></>,
  eyeOff: <><path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-3 3.6M6.4 7.6A16 16 0 0 0 2.5 12S6 18 12 18a9 9 0 0 0 4-.9" /><path d="M9.9 10a2.8 2.8 0 0 0 4 4" /></>,
  edit: <path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3" />,
  out: <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" />,
  site: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  note: <path d="M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4" />,
};
const Icon = ({ d, size = 20 }: { d: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const STATUS_ICON: Record<EventStatus, ReactNode> = { booked: I.cal, 'in-progress': I.live, completed: I.done };

export default function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [events, setEvents] = useState<ShowEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<ShowEvent | null>(null);
  const [toast, setToast] = useState<{ text: string; err?: boolean } | null>(null);
  const timer = useRef(0);

  useEffect(() => {
    document.title = 'Manager · Latif Khan';
    api.session().then(setAuthed).catch(() => setAuthed(false));
  }, []);

  const say = (text: string, err = false) => {
    setToast({ text, err });
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 3200);
  };
  const fail = useCallback((err: unknown) => {
    if (err instanceof AuthError) setAuthed(false);
    say(err instanceof Error ? err.message : 'Something went wrong.', true);
  }, []);

  useEffect(() => {
    if (!authed) return;
    setLoading(true);
    api.events().then(setEvents).catch(fail).finally(() => setLoading(false));
  }, [authed, fail]);

  const save = async (next: ShowEvent[], ok = 'Saved. The website is updated.') => {
    try { setEvents(await api.saveEvents(next)); say(ok); return true; } catch (err) { fail(err); return false; }
  };

  const counts = useMemo(() => Object.fromEntries(STATUSES.map((s) => [s, events.filter((e) => e.status === s).length])) as Record<EventStatus, number>, [events]);
  const next = useMemo(() => events.filter((e) => e.status !== 'completed' && daysFrom(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date))[0], [events]);
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = events
      .filter((e) => filter === 'all' || e.status === filter)
      .filter((e) => !q || [e.title, e.venue, e.city, e.note].join(' ').toLowerCase().includes(q))
      .sort((a, b) => a.date.localeCompare(b.date));
    const map = new Map<string, ShowEvent[]>();
    rows.forEach((e) => { const k = monthKey(e.date); map.set(k, [...(map.get(k) ?? []), e]); });
    return [...map.entries()];
  }, [events, filter, query]);

  if (authed === null) return <div className="ad ad-boot"><Mark size={40} /></div>;
  if (!authed) return <Login onIn={() => setAuthed(true)} />;

  const update = (id: string, patch: Partial<ShowEvent>, msg: string) => save(events.map((x) => (x.id === id ? { ...x, ...patch } : x)), msg);
  const hello = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="ad ad-shell">
      <aside className="ad-side">
        <p className="ad-brand"><Mark size={26} /> <span>Latif Khan</span></p>
        <nav className="ad-nav">
          <a className="is-on" href="#list"><Icon d={I.cal} /> Performances</a>
          <a href="/#events" target="_blank" rel="noreferrer"><Icon d={I.site} /> View website</a>
        </nav>
        <div className="ad-side-foot">
          <div className="ad-me"><span className="ad-avatar">Y</span><div><strong>Yakub Khan</strong><small>Manager</small></div></div>
          <button className="ad-ghost-btn" onClick={async () => { await api.logout().catch(() => {}); setAuthed(false); }}><Icon d={I.out} size={18} /> Sign out</button>
        </div>
      </aside>

      <main className="ad-main" id="list">
        <header className="ad-head">
          <div>
            <p className="ad-hi">{hello}, Yakub ji</p>
            <h1>Performances</h1>
            <p className="ad-sub">Everything here appears in “Where he plays next” on the website, the moment you save.</p>
          </div>
          <button className="ad-btn" onClick={() => setEditing(blank())}><Icon d={I.plus} /> Add performance</button>
        </header>

        <section className="ad-top">
          <article className={`ad-next ${next ? '' : 'is-empty'}`}>
            {next ? (
              <>
                <p className="ad-next-label">{next.status === 'in-progress' ? <><i className="ad-dot" /> On now</> : 'Next up'}</p>
                <h2>{next.title}</h2>
                <p className="ad-next-meta">
                  <span><Icon d={I.cal} size={16} /> {day(next.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                  {(next.venue || next.city) && <span><Icon d={I.pin} size={16} /> {[next.venue, next.city].filter(Boolean).join(', ')}</span>}
                  {next.time && <span><Icon d={I.clock} size={16} /> {next.time}</span>}
                </p>
                {next.status !== 'in-progress' && <p className="ad-count"><strong>{daysFrom(next.date) === 0 ? 'Today' : daysFrom(next.date)}</strong>{daysFrom(next.date) > 0 && <span>{daysFrom(next.date) === 1 ? 'day to go' : 'days to go'}</span>}</p>}
              </>
            ) : (
              <>
                <p className="ad-next-label">Next up</p>
                <h2>No dates coming up yet</h2>
                <p className="ad-next-meta">Add the next concert and it will show here and on the website.</p>
              </>
            )}
          </article>

          <div className="ad-stats">
            {STATUSES.map((s) => (
              <button key={s} className={`ad-stat st-${s}`} aria-pressed={filter === s} onClick={() => setFilter(filter === s ? 'all' : s)}>
                <span className="ad-stat-icon"><Icon d={STATUS_ICON[s]} /></span>
                <strong>{counts[s]}</strong>
                <span className="ad-stat-name">{STATUS_LABEL[s]}</span>
                <small>{HINT[s]}</small>
              </button>
            ))}
          </div>
        </section>

        <div className="ad-tools">
          <div className="ad-seg" role="group" aria-label="Show">
            {(['all', ...STATUSES] as Filter[]).map((f) => (
              <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === 'all' ? 'All' : STATUS_LABEL[f]} <span>{f === 'all' ? events.length : counts[f]}</span>
              </button>
            ))}
          </div>
          <label className="ad-search">
            <Icon d={I.search} size={18} />
            <span className="sr-only">Search performances</span>
            <input type="search" placeholder="Search by name, venue or city" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>

        {loading ? (
          <div className="ad-skeleton" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} />)}</div>
        ) : groups.length === 0 ? (
          <div className="ad-empty">
            <Mark size={44} />
            <h3>{query ? 'Nothing matches that search' : events.length ? 'Nothing in this list' : 'No performances yet'}</h3>
            <p>{query ? 'Try a different name, venue or city.' : 'Add a concert, festival or wedding and it appears on the website straight away.'}</p>
            {!query && <button className="ad-btn" onClick={() => setEditing(blank())}><Icon d={I.plus} /> Add performance</button>}
          </div>
        ) : (
          groups.map(([month, rows]) => (
            <section key={month} className="ad-month">
              <h3 className="ad-month-title">{month} <span>{rows.length}</span></h3>
              <ul className="ad-list">
                {rows.map((e) => {
                  const d = day(e.date);
                  const n = daysFrom(e.date);
                  return (
                    <li key={e.id} className={`ad-row st-${e.status} ${e.visible ? '' : 'is-off'}`}>
                      <div className="ad-date">
                        <strong>{d.getDate()}</strong>
                        <span>{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                      </div>
                      <div className="ad-what">
                        <strong>{e.title}</strong>
                        <span className="ad-meta">
                          {(e.venue || e.city) && <span><Icon d={I.pin} size={15} /> {[e.venue, e.city].filter(Boolean).join(', ')}</span>}
                          {e.time && <span><Icon d={I.clock} size={15} /> {e.time}</span>}
                          {e.status === 'booked' && n >= 0 && <span className="ad-in">{n === 0 ? 'today' : `in ${n} day${n === 1 ? '' : 's'}`}</span>}
                        </span>
                        {e.note && <span className="ad-note"><Icon d={I.note} size={15} /> {e.note}</span>}
                      </div>
                      <label className={`ad-pill st-${e.status}`}>
                        <span className="sr-only">Status of {e.title}</span>
                        <i aria-hidden="true" />
                        <select value={e.status} onChange={(ev) => update(e.id, { status: ev.target.value as EventStatus }, `Moved to ${STATUS_LABEL[ev.target.value as EventStatus].toLowerCase()}.`)}>
                          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                        </select>
                      </label>
                      <div className="ad-actions">
                        <button className="ad-icon-btn" title={e.visible ? 'Shown on website. Click to hide' : 'Hidden. Click to show on website'} aria-label={e.visible ? `Hide ${e.title} from the website` : `Show ${e.title} on the website`}
                          onClick={() => update(e.id, { visible: !e.visible }, e.visible ? 'Hidden from the website.' : 'Now shown on the website.')}>
                          <Icon d={e.visible ? I.eye : I.eyeOff} />
                        </button>
                        <button className="ad-icon-btn" title="Edit" aria-label={`Edit ${e.title}`} onClick={() => setEditing(e)}><Icon d={I.edit} /></button>
                        <button className="ad-icon-btn danger" title="Delete" aria-label={`Delete ${e.title}`}
                          onClick={() => { if (confirm(`Delete “${e.title}”? This cannot be undone.`)) save(events.filter((x) => x.id !== e.id), 'Performance deleted.'); }}>
                          <Icon d={I.trash} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </main>

      <button className="ad-fab" onClick={() => setEditing(blank())} aria-label="Add performance"><Icon d={I.plus} size={24} /></button>

      {editing && (
        <Drawer value={editing} onCancel={() => setEditing(null)} onSave={async (item) => {
          const nextList = item.id ? events.map((x) => (x.id === item.id ? item : x)) : [...events, { ...item, id: Math.random().toString(36).slice(2, 10) }];
          if (await save(nextList, item.id ? 'Changes saved.' : 'Added. It is on the website now.')) setEditing(null);
        }} />
      )}
      {toast && <p className={`ad-toast ${toast.err ? 'err' : ''}`} role="status"><Icon d={toast.err ? I.close : I.done} size={18} /> {toast.text}</p>}
    </div>
  );
}

function Login({ onIn }: { onIn: () => void }) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const pw = String(new FormData(e.currentTarget).get('password') ?? '');
    setBusy(true); setMsg('');
    try { await api.login(pw); onIn(); } catch (err) { setMsg(err instanceof Error ? err.message : 'Could not sign in.'); } finally { setBusy(false); }
  };
  return (
    <div className="ad ad-login">
      <div className="ad-login-art" aria-hidden="true">
        <div className="ad-login-glow" />
        <figure className="ad-login-arch"><img src="/media/latif-hero.webp" alt="" /></figure>
      </div>
      <main className="ad-login-side">
        <p className="ad-brand"><Mark size={26} /> <span>Latif Khan</span></p>
        <form className="ad-login-form" onSubmit={submit}>
          <p className="ad-hi">Manager sign-in</p>
          <h1>Namaste, Yakub ji</h1>
          <p className="ad-sub">Add Latif’s upcoming, ongoing and finished performances. Changes show on the website straight away.</p>
          <label className="ad-field">
            <span>Password</span>
            <div className="ad-pass">
              <input type={show ? 'text' : 'password'} name="password" required autoComplete="current-password" autoFocus aria-describedby={msg ? 'login-err' : undefined} />
              <button type="button" className="ad-icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}><Icon d={show ? I.eyeOff : I.eye} size={18} /></button>
            </div>
          </label>
          <button className="ad-btn ad-btn-wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <p id="login-err" className="ad-err" role="alert">{msg}</p>
        </form>
        <a className="ad-back" href="/">← Back to the website</a>
      </main>
    </div>
  );
}

function Drawer({ value, onSave, onCancel }: { value: ShowEvent; onSave: (e: ShowEvent) => void; onCancel: () => void }) {
  const [v, setV] = useState(value);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const set = <K extends keyof ShowEvent>(k: K, val: ShowEvent[K]) => setV((x) => ({ ...x, [k]: val }));
  const dirty = JSON.stringify(v) !== JSON.stringify(value);
  const cancel = () => { if (!dirty || confirm('Discard your changes?')) onCancel(); };
  const d = v.date ? day(v.date) : null;
  return (
    <dialog className="ad-drawer" ref={ref} onCancel={(e) => { e.preventDefault(); cancel(); }} onClick={(e) => { if (e.target === ref.current) cancel(); }} aria-labelledby="drawer-title">
      <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); await onSave(v); setBusy(false); }}>
        <header className="ad-drawer-head">
          <h2 id="drawer-title">{value.id ? 'Edit performance' : 'New performance'}</h2>
          <button type="button" className="ad-icon-btn" onClick={cancel} aria-label="Close"><Icon d={I.close} /></button>
        </header>

        <div className="ad-drawer-body">
          <label className="ad-field full"><span>Event name *</span><input required maxLength={120} value={v.title} onChange={(e) => set('title', e.target.value)} placeholder="Desert Festival concert" /></label>
          <label className="ad-field"><span>Date *</span><input type="date" required value={v.date} onChange={(e) => set('date', e.target.value)} /></label>
          <label className="ad-field"><span>Time</span><input maxLength={30} value={v.time} onChange={(e) => set('time', e.target.value)} placeholder="7:30 pm" /></label>
          <label className="ad-field"><span>Venue</span><input maxLength={120} value={v.venue} onChange={(e) => set('venue', e.target.value)} placeholder="Sam sand dunes" /></label>
          <label className="ad-field"><span>City or country</span><input maxLength={80} value={v.city} onChange={(e) => set('city', e.target.value)} placeholder="Jaisalmer" /></label>
          <label className="ad-field full"><span>Note for visitors</span><textarea maxLength={300} rows={2} value={v.note} onChange={(e) => set('note', e.target.value)} placeholder="Open to all · Private event" /></label>

          <fieldset className="ad-status full">
            <legend>Status</legend>
            {STATUSES.map((s) => (
              <label key={s} className={`st-${s}`}>
                <input type="radio" name="status" checked={v.status === s} onChange={() => set('status', s)} />
                <span><Icon d={STATUS_ICON[s]} size={18} /><b>{STATUS_LABEL[s]}</b><small>{HINT[s]}</small></span>
              </label>
            ))}
          </fieldset>

          <label className="ad-toggle full">
            <input type="checkbox" checked={v.visible} onChange={(e) => set('visible', e.target.checked)} />
            <span aria-hidden="true" />
            <div><b>Show on the website</b><small>Turn off to keep it here privately.</small></div>
          </label>

          <div className="ad-preview full" aria-label="Preview on the website">
            <p className="ad-preview-label">How it looks on the website</p>
            <div className={`ad-preview-row ${v.visible ? '' : 'is-off'}`}>
              <p className="ad-preview-date"><strong>{d ? d.getDate() : '–'}</strong><span>{d ? d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : 'Pick a date'}<br />{d ? d.toLocaleDateString('en-GB', { weekday: 'long' }) : ''}</span></p>
              <div>
                <h4>{v.title || 'Event name'}</h4>
                <p>{[v.venue, v.city].filter(Boolean).join(', ') || 'Venue, city'}</p>
                {v.note && <small>{v.note}</small>}
              </div>
              <p className="ad-preview-meta">{v.status === 'in-progress' && <em>On now</em>}{v.time}</p>
            </div>
            {!v.visible && <p className="ad-preview-hidden">Hidden: visitors will not see this.</p>}
          </div>
        </div>

        <footer className="ad-drawer-foot">
          <button className="ad-ghost-btn" type="button" onClick={cancel}>Cancel</button>
          <button className="ad-btn" type="submit" disabled={busy}>{busy ? 'Saving…' : value.id ? 'Save changes' : 'Add performance'}</button>
        </footer>
      </form>
    </dialog>
  );
}
