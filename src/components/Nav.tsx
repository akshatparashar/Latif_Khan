import { useEffect, useRef, useState } from 'react';
import { NAV, CONTACT } from '../data/content';
import { goTo, lockScroll, gsap, reduced } from '../lib/motion';
import Logo from './Logo';
import './Nav.css';

export default function Nav({ show }: { show: boolean }) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);

  const bar = useRef<HTMLElement>(null);

  // tuck away while reading down, return on the way up; take the ink of the chapter beneath
  useEffect(() => {
    let last = window.scrollY, raf = 0;
    const ink = () => {
      raf = 0;
      const el = bar.current;
      if (!el) return;
      // only over the open Hamira photograph does the bar invert itself
      const ham = document.querySelector('.ham-stage')?.getBoundingClientRect();
      el.classList.toggle('is-blend', !!ham && ham.top < 40 && ham.bottom > 40);
    };
    const on = () => {
      const y = window.scrollY;
      setHidden(y > last && y > 240);
      last = y;
      if (!raf) raf = requestAnimationFrame(ink);
    };
    ink();
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    lockScroll(open);
    const el = sheet.current;
    if (!el) return;
    if (open && !reduced()) {
      gsap.fromTo(el.querySelectorAll('[data-m]'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.9, delay: 0.1 });
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    if (open) window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    window.setTimeout(() => goTo(id), open ? 250 : 0);
  };

  return (
    <>
      <header ref={bar} className={`nav ${show ? 'is-on' : ''} ${hidden && !open ? 'is-tucked' : ''} ${open ? 'is-open' : ''}`}>
        <a href="#top" onClick={jump('top')} aria-label="Latif Khan, back to the top"><Logo /></a>
        <nav aria-label="Sections" className="nav-links">
          {NAV.map((n) => <a key={n.id} href={`#${n.id}`} onClick={jump(n.id)}>{n.label}</a>)}
        </nav>
        <button className="nav-menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </header>

      <div id="menu" className={`menu ${open ? 'is-open' : ''}`} ref={sheet} aria-hidden={!open} inert={!open}>
        <nav aria-label="Sections">
          {NAV.map((n) => <a key={n.id} href={`#${n.id}`} onClick={jump(n.id)} data-m>{n.label}</a>)}
        </nav>
        <div className="menu-foot" data-m>
          <p className="small">Manager · {CONTACT.manager}</p>
          <a href={CONTACT.tel} className="link">{CONTACT.phone}</a>
          <a href={CONTACT.whatsapp} className="link" target="_blank" rel="noreferrer">WhatsApp</a>
        </div>
      </div>
    </>
  );
}
