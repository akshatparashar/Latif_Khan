import { useRef } from 'react';
import { CONTACT, STRIP, NAV } from '../data/content';
import { useRise, useReveal, goTo } from '../lib/motion';
import { Mark } from './Logo';
import './Contact.css';

export function Contact() {
  const root = useRef<HTMLElement>(null);
  useRise(root);
  useReveal(root);

  return (
    <section id="contact" className="contact" data-theme="sand" ref={root} aria-labelledby="contact-title">
      <div className="strip" aria-hidden="true">
        <div className="strip-track">
          {[...STRIP, ...STRIP].map((s, i) => <img key={i} src={s} alt="" loading="lazy" width={200} height={150} />)}
        </div>
      </div>

      <div className="chapter contact-body">
        <div className="ct-head">
          <h2 id="contact-title" className="head" data-rise>Talk to his manager</h2>
          <p className="lead" data-rise>For concerts, festivals, collaborations and celebrations, write or call Yakub Khan. He answers on WhatsApp fastest.</p>
          <figure className="ct-photo pic" data-reveal>
            <img src="/media/on-the-road.webp" width={960} height={1280} loading="lazy" alt="Latif Khan and the ensemble with their instrument cases at an airport, on the way to a concert" />
            </figure>
          <p className="small soft">On the road with the ensemble, instruments packed.</p>
        </div>

        <div className="ct-card" data-rise>
          <div className="ct-who">
            <p className="ct-name">{CONTACT.manager}</p>
            <p className="small">Manager, bookings and management</p>
          </div>
          <dl className="ct-lines">
            <div><dt className="small">Phone</dt><dd><a href={CONTACT.tel}>{CONTACT.phone}</a></dd></div>
            <div><dt className="small">WhatsApp</dt><dd><a href={CONTACT.whatsapp} target="_blank" rel="noreferrer">Send a message</a></dd></div>
            <div><dt className="small">Email</dt><dd><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></dd></div>
            <div><dt className="small">Instagram</dt><dd><a href={CONTACT.instagram} target="_blank" rel="noreferrer">{CONTACT.handle}</a></dd></div>
            <div><dt className="small">Home</dt><dd>{CONTACT.home}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="foot" data-theme="night">
      <p className="foot-name" aria-label="Latif Khan"><Mark size={0} /><span>Latif Khan</span></p>
      <div className="foot-row">
        <div className="foot-places">
          <a href={CONTACT.tel}>{CONTACT.phone}</a>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <a href={CONTACT.instagram} target="_blank" rel="noreferrer">{CONTACT.handle}</a>
        </div>
        <nav className="foot-links small" aria-label="Footer">
          <ul>{NAV.map((n) => <li key={n.id}><a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); goTo(n.id); }}>{n.label}</a></li>)}</ul>
          <ul>
            <li>Hamira, Jaisalmer</li>
            <li>Rajasthan, India</li>
            <li>{CONTACT.coords}</li>
          </ul>
          <ul>
            <li><a href="/admin">Manager sign-in</a></li>
            <li><a href={CONTACT.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a></li>
          </ul>
        </nav>
      </div>
      <div className="foot-legal small">
        <p>© {year} Latif Khan. Photographs from Latif’s own archive. Kamaicha photograph by Neek-Theri, CC BY-SA 4.0, via Wikimedia Commons.</p>
        <a href="#top" onClick={(e) => { e.preventDefault(); goTo('top'); }}>Back to the top ↑</a>
      </div>
    </footer>
  );
}
