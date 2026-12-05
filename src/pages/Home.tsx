import { useEffect, useRef, useState } from 'react';
import Preloader from '../components/Preloader';
import Nav from '../components/Nav';
import Hero from '../components/Hero';
import Story from '../components/Story';
import Music from '../components/Music';
import Instruments from '../components/Instruments';
import Roots from '../components/Roots';
import Hamira from '../components/Hamira';
import Stage from '../components/Stage';
import Journey from '../components/Journey';
import Events from '../components/Events';
import { Contact, Footer } from '../components/Contact';
import { startScroll, ScrollTrigger, gsap, setTheme, reduced, type Theme } from '../lib/motion';

const skipIntro = () => {
  const q = new URLSearchParams(window.location.search);
  return q.has('nointro') || (navigator.webdriver && !q.has('intro'));
};

export default function Home() {
  const [entered, setEntered] = useState(skipIntro);     // the strike has landed: the page may show itself
  const [loaderGone, setLoaderGone] = useState(skipIntro);
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loaderGone) { document.body.classList.add('is-locked'); return; }
    document.body.classList.remove('is-locked');
    const stop = startScroll();
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    const t = window.setTimeout(refresh, 600);
    return () => { stop(); window.removeEventListener('load', refresh); clearTimeout(t); };
  }, [loaderGone]);

  // the page colour turns as each chapter takes the middle of the screen
  useEffect(() => {
    setTheme('night', true);
    const triggers = [...document.querySelectorAll<HTMLElement>('[data-theme]')].map((el) =>
      ScrollTrigger.create({
        trigger: el, start: 'top 55%', end: 'bottom 55%',
        onToggle: (self) => { if (self.isActive) setTheme(el.dataset.theme as Theme); },
      }));
    return () => triggers.forEach((t) => t.kill());
  }, []);

  // a warm light that drifts after the pointer, slowly, like a lamp being carried
  useEffect(() => {
    const el = glow.current;
    if (!el || reduced()) return;
    const [a, b] = el.children as unknown as HTMLElement[];
    const pos = { x: window.innerWidth * 0.62, y: window.innerHeight * 0.45 };
    const ax = gsap.quickTo(a, 'x', { duration: 2.2, ease: 'power3' }), ay = gsap.quickTo(a, 'y', { duration: 2.2, ease: 'power3' });
    const bx = gsap.quickTo(b, 'x', { duration: 4, ease: 'power3' }), by = gsap.quickTo(b, 'y', { duration: 4, ease: 'power3' });
    const go = () => { ax(pos.x); ay(pos.y); bx(window.innerWidth - pos.x * 0.6); by(window.innerHeight - pos.y * 0.5); };
    go();
    const move = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; pos.x = e.clientX; pos.y = e.clientY; go(); };
    // on touch screens the light wanders by itself
    const drift = window.matchMedia('(pointer: coarse)').matches
      ? gsap.to(pos, { x: () => window.innerWidth * 0.3, y: () => window.innerHeight * 0.7, duration: 9, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: go })
      : null;
    window.addEventListener('pointermove', move);
    return () => { window.removeEventListener('pointermove', move); drift?.kill(); };
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="ambience" ref={glow} aria-hidden="true"><i /><i /></div>
      <div className="grain" aria-hidden="true" />
      {!loaderGone && <Preloader onImpact={() => setEntered(true)} onDone={() => setLoaderGone(true)} />}
      <Nav show={entered} />
      <main id="main">
        <Hero entered={entered} />
        <Story />
        <Music />
        <Instruments />
        <Roots />
        <Hamira />
        <Stage />
        <Journey />
        <Events />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
