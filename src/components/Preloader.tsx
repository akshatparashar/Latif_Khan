import { useEffect, useRef, useState } from 'react';
import { PixelField, loadImg } from '../lib/pixels';
import { gsap, reduced } from '../lib/motion';
import './Preloader.css';

/* The two photographs were taken a moment apart: the hand above the skin, then on it.
   Both are cropped so the drum head sits at the same place in each. */
const READY = '/media/strike-a.webp';
const HIT = '/media/strike-b.webp';
const HEAD: [number, number] = [0.63, 0.545]; // centre of the right-hand drum head
const WAIT_FOR = ['/media/latif-hero.webp'];
const MIN_MS = 1250;

interface Props { onImpact: () => void; onDone: () => void }

export default function Preloader({ onImpact, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pct, setPct] = useState(0);
  const [struck, setStruck] = useState(false);
  const done = useRef({ impact: onImpact, done: onDone });
  done.current = { impact: onImpact, done: onDone };

  useEffect(() => {
    const cv = canvas.current!;
    const field = new PixelField(cv, 32, 1);
    let raf = 0, alive = true, ready = false, fired = false;
    const t0 = performance.now();
    const finalCell = () => Math.max(7, Math.min(12, Math.round(window.innerWidth / 130)));

    const loop = (now: number) => { field.draw(now); raf = requestAnimationFrame(loop); };
    const onResize = () => field.resize();

    const tap = (amp: number) => {
      const [x, y] = field.toCanvas(HEAD[0], HEAD[1]);
      field.frame = 1;
      field.ripples.push({ x, y, t0: performance.now(), amp, speed: 0.55, width: 16, life: 1100 });
      gsap.fromTo(field.shake, { x: 0, y: 1.5 }, { x: 0, y: 0, duration: 0.25, ease: 'power2.out' });
      window.setTimeout(() => { if (!fired) field.frame = 0; }, 130);
    };

    const strike = () => {
      if (fired || !alive) return;
      fired = true;
      const [x, y] = field.toCanvas(HEAD[0], HEAD[1]);
      const { w, h } = field.size;
      const far = Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y));
      const tl = gsap.timeline();
      // the hand draws back a touch, the frame leans in
      tl.to(cv, { scale: 1.035, duration: 0.2, ease: 'power2.in', transformOrigin: `${x}px ${y}px` });
      tl.add(() => {
        field.frame = 1;
        field.gap = 0;
        root.current?.classList.add('is-struck');
        setStruck(true);
        const now = performance.now();
        // the crest needs ~1s to reach the farthest corner; the trailing edge clears 2 widths later
        field.ripples.push({ x, y, t0: now, amp: 26, speed: far / 950, width: 46, life: 950 + (46 * 2.2 * 950) / far, carry: true });
        field.ripples.push({ x, y, t0: now + 150, amp: 9, speed: far / 1100, width: 22, life: 1300 });
        done.current.impact();
      });
      tl.fromTo(field, { flash: 0.45 }, { flash: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, '<');
      tl.fromTo(field.shake, { x: -7, y: 5 }, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1.2, 0.35)', immediateRender: false }, '<');
      tl.to(cv, { scale: 1, duration: 0.9, ease: 'expo.out' }, '<');
      tl.add(() => { alive = false; done.current.done(); }, '<1.1');
    };

    (async () => {
      const [a, b] = await Promise.all([loadImg(READY), loadImg(HIT)]);
      if (!alive) return;
      field.setFrames([{ img: a, focus: HEAD }, { img: b, focus: HEAD }]);
      field.resize();
      field.bornAt = performance.now();
      field.bornSpread = 450;
      raf = requestAnimationFrame(loop);
      window.addEventListener('resize', onResize);

      if (reduced()) {
        field.setCell(finalCell());
        await Promise.all(WAIT_FOR.map((s) => loadImg(s).catch(() => null)));
        setPct(100);
        window.setTimeout(() => { done.current.impact(); gsap.to(root.current, { opacity: 0, duration: 0.4, onComplete: () => done.current.done() }); }, 600);
        return;
      }

      // the picture sharpens as the page loads
      let loaded = 0;
      const total = WAIT_FOR.length + 1;
      const step = () => {
        loaded++;
        const p = loaded / total;
        setPct(Math.round(p * 100));
        field.setCell(Math.round(32 - (32 - finalCell()) * p));
      };
      WAIT_FOR.forEach((s) => loadImg(s).catch(() => null).then(step));
      document.fonts.ready.then(step);

      window.setTimeout(() => field.setCell(Math.max(finalCell(), 18)), 260);
      window.setTimeout(() => tap(5), 520);
      window.setTimeout(() => tap(7), 930);

      const wait = () => {
        if (!alive) return;
        if (loaded >= total && performance.now() - t0 > MIN_MS) { ready = true; field.setCell(finalCell()); window.setTimeout(strike, 120); }
        else window.setTimeout(wait, 60);
      };
      wait();
    })();

    const early = () => { if (ready) strike(); };
    window.addEventListener('pointerdown', early);
    window.addEventListener('keydown', early);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', early);
      window.removeEventListener('keydown', early);
    };
  }, []);

  return (
    <div className="pl" ref={root} role="status" aria-label={struck ? 'Loaded' : `Loading, ${pct} percent`}>
      <canvas ref={canvas} className="pl-canvas" aria-hidden="true" />
      <div className="pl-meta" aria-hidden="true">
        <span className="pl-name">Latif Khan</span>
        <span className="pl-pct">{pct}%</span>
      </div>
    </div>
  );
}
