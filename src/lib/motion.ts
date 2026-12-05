import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import type { RefObject } from 'react';

gsap.registerPlugin(ScrollTrigger, useGSAP);
gsap.defaults({ ease: 'expo.out', duration: 1.1 });

export { gsap, ScrollTrigger, useGSAP };

export const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ───────── smooth scroll ───────── */
let lenis: Lenis | null = null;

export function startScroll() {
  if (lenis || reduced()) return () => {};
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(raf); lenis?.destroy(); lenis = null; };
}

export function goTo(id: string) {
  const el = id === 'top' ? document.body : document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
  if (id !== 'top') { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
}

export function lockScroll(on: boolean) {
  if (on) lenis?.stop(); else lenis?.start();
  document.body.classList.toggle('is-locked', on);
}

/** Heading, then text, then pictures: every [data-rise] in a section lifts in order as it enters. */
export function useRise(scope: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const items = gsap.utils.toArray<HTMLElement>('[data-rise]', scope.current);
    if (!items.length) return;
    if (reduced()) { gsap.set(items, { opacity: 1, y: 0 }); return; }
    ScrollTrigger.batch(items, {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08, overwrite: true }),
    });
  }, { scope });
}

/** Pictures arrive softly: the frame rises and settles while the photograph inside eases from closer in. */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const frames = gsap.utils.toArray<HTMLElement>('[data-reveal]', scope.current);
    const drift = gsap.utils.toArray<HTMLElement>('[data-speed]', scope.current);
    if (reduced()) { gsap.set(frames, { opacity: 1 }); return; }
    frames.forEach((f) => {
      const img = f.querySelector('img, video');
      const tl = gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 90%', once: true } });
      tl.fromTo(f, { opacity: 0, y: 70, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 1.6, ease: 'expo.out' });
      if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 2, ease: 'expo.out' }, 0);
    });
    // each picture floats at its own depth as the page passes
    drift.forEach((el) => {
      const s = parseFloat(el.dataset.speed || '0');
      gsap.fromTo(el, { yPercent: s * 50 }, { yPercent: -s * 50, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }, { scope });
}

/* ───────── the page colour: one evening that turns as you read ───────── */
export const THEMES = {
  night:   { bg: '#0e0a08', ink: '#f3ede4', accent: '#f2a900', glow: '#f2a900' },
  wine:    { bg: '#2c0a11', ink: '#f6ece3', accent: '#f4b638', glow: '#d0263f' },
  ember:   { bg: '#1f100a', ink: '#f3e9dd', accent: '#f2a900', glow: '#e46a22' },
  sand:    { bg: '#ebe2d2', ink: '#1c130e', accent: '#8f1a2a', glow: '#f2a900' },
  saffron: { bg: '#eda51c', ink: '#1a100b', accent: '#3a0d16', glow: '#fff1c2' },
  forest:  { bg: '#0f1d16', ink: '#eef0e8', accent: '#f2a900', glow: '#3f9466' },
} as const;
export type Theme = keyof typeof THEMES;

export function setTheme(t: Theme, instant = false) {
  const v = THEMES[t];
  gsap.to(document.documentElement, {
    '--bg': v.bg, '--ink': v.ink, '--accent': v.accent, '--glow': v.glow,
    duration: instant || reduced() ? 0 : 1.4, ease: 'power2.inOut', overwrite: true,
  });
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', v.bg);
}
