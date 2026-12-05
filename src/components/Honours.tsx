import { useRef } from 'react';
import { COLLABORATORS, HONOURS, SEEN_ON } from '../data/content';
import { gsap, useGSAP, reduced, useRise, ScrollTrigger } from '../lib/motion';
import { Mark } from './Logo';
import './Honours.css';

const half = Math.ceil(COLLABORATORS.length / 2);
const ROWS = [COLLABORATORS.slice(0, half), COLLABORATORS.slice(half)];
const TICKET_TILT = [-7, 4, -3, 6, -5];

/* An award seal: the honour's name runs around the rim, the dholak mark sits in the middle. */
function Seal({ name, i }: { name: string; i: number }) {
  const id = `seal-${i}`;
  const text = name.length > 20 ? `${name} · ` : `${name} · ${name} · `;
  return (
    <li className="seal" style={{ ['--i' as string]: i }}>
      <div className="seal-hover"><div className="seal-disc">
        <svg viewBox="0 0 200 200" className="seal-ring" aria-hidden="true">
          <defs><path id={id} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
          <text><textPath href={`#${id}`} textLength="488" lengthAdjust="spacing">{text}</textPath></text>
        </svg>
        <span className="seal-core"><Mark size={0} /></span>
      </div></div>
      <p className="seal-name">{name}</p>
    </li>
  );
}

export default function Honours() {
  const root = useRef<HTMLElement>(null);
  useRise(root);

  useGSAP(() => {
    if (reduced()) return;
    // the two rows of names drift in opposite directions, and run faster while you scroll
    const rows = gsap.utils.toArray<HTMLElement>('.hn-row-track');
    const loops = rows.map((r, i) => gsap.fromTo(r, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 38, ease: 'none', repeat: -1 }));
    ScrollTrigger.create({
      trigger: root.current, start: 'top bottom', end: 'bottom top',
      onUpdate: (s) => {
        const v = Math.min(4, 1 + Math.abs(s.getVelocity()) / 400);
        loops.forEach((l) => gsap.to(l, { timeScale: v, duration: 0.3, overwrite: true, onComplete: () => { gsap.to(l, { timeScale: 1, duration: 1.2 }); } }));
      },
    });

    // seals stamp in, then turn slowly forever
    gsap.fromTo('.seal-disc', { scale: 0.4, rotate: -90, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, stagger: 0.1, duration: 1.4, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.hn-seals', start: 'top 85%', once: true } });
    gsap.utils.toArray<SVGElement>('.seal-ring').forEach((r, i) => gsap.to(r, { rotate: i % 2 ? -360 : 360, duration: 26 + i * 4, ease: 'none', repeat: -1, transformOrigin: '50% 50%' }));

    // the tickets are tossed onto the table
    gsap.from('.ticket', {
      y: -160, rotate: (i) => (TICKET_TILT[i % TICKET_TILT.length] ?? 0) * -3, opacity: 0, stagger: 0.09, duration: 1.3, ease: 'back.out(1.3)',
      scrollTrigger: { trigger: '.hn-tickets', start: 'top 85%', once: true },
    });
  }, { scope: root });

  return (
    <section className="honours" ref={root} aria-labelledby="hn-title">
      <h2 id="hn-title" className="sr-only">Achievements</h2>

      {/* shared the stage */}
      <div className="hn-block">
        <div className="hn-head">
          <h3 className="hn-title" data-rise>On stage with</h3>
          <p className="soft" data-rise>Classical masters, Bollywood voices and Grammy winners from four continents.</p>
        </div>
        <div className="hn-rows" aria-label={COLLABORATORS.join(', ')}>
          {ROWS.map((row, r) => (
            <div className="hn-row" key={r} aria-hidden="true">
              <div className="hn-row-track">
                {[...row, ...row, ...row, ...row].map((n, i) => (
                  <span key={i} className={`hn-name ${(i + r) % 2 ? 'is-accent' : ''}`}>{n}<i>✦</i></span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* honoured by */}
      <div className="hn-block">
        <div className="hn-head">
          <h3 className="hn-title" data-rise>Honoured by</h3>
          <p className="soft" data-rise>Recognised for carrying the Manganiyar tradition to new audiences.</p>
        </div>
        <ul className="hn-seals">
          {HONOURS.map((h, i) => <Seal key={h} name={h} i={i} />)}
        </ul>
      </div>

      {/* seen on */}
      <div className="hn-block">
        <div className="hn-head">
          <h3 className="hn-title" data-rise>Seen on</h3>
          <p className="soft" data-rise>Television, festivals and the world stage.</p>
        </div>
        <ul className="hn-tickets">
          {SEEN_ON.map((s, i) => (
            <li key={s} className={`ticket t-${i % 5}`} style={{ ['--tilt' as string]: `${TICKET_TILT[i % TICKET_TILT.length]}deg` }}>
              <span className="ticket-main">
                <small>Featuring Latif Khan</small>
                <b>{s}</b>
              </span>
              <span className="ticket-stub" aria-hidden="true"><Mark size={0} /></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
