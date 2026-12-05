import { useEffect, useRef, useState } from 'react';
import { BOLS } from '../data/content';
import { getAnalyser, playLive, stopLive, strike, unlock } from '../lib/audio';
import { gsap, useRise, useReveal, reduced } from '../lib/motion';
import './Music.css';

const HEAD = { x: 0.42, y: 0.56 };   // the top head of the dholak inside the arch

type Mode = 'idle' | 'live' | 'cycle';

export default function Music() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rings = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('idle');
  const [hit, setHit] = useState(-1);
  const [inView, setInView] = useState(false);
  useRise(root);
  useReveal(root);

  // a sound wave leaves the skin: a soft ring opens from where the drum was struck
  const ring = (x = HEAD.x, y = HEAD.y, strength = 1) => {
    const box = rings.current;
    if (!box || reduced()) return;
    const r = document.createElement('i');
    r.style.left = `${x * 100}%`;
    r.style.top = `${y * 100}%`;
    box.appendChild(r);
    gsap.fromTo(r, { scale: 0.1, opacity: 0.9 }, { scale: 2.2 + strength * 2.6, opacity: 0, duration: 1.5 + strength * 0.4, ease: 'expo.out', onComplete: () => r.remove() });
    const img = stage.current?.querySelector('img');
    if (img) gsap.fromTo(img, { scale: 1 + 0.025 * strength }, { scale: 1, duration: 0.6, ease: 'power3.out', overwrite: true });
  };

  const play = (i: number, vol = 1, x?: number, y?: number) => {
    strike(BOLS[i].kind, vol);
    ring(x, y, BOLS[i].kind === 'both' || BOLS[i].kind === 'bass' ? 1 : 0.55);
    setHit(i);
    window.setTimeout(() => setHit((h) => (h === i ? -1 : h)), 170);
  };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '0px 0px -10% 0px' });
    io.observe(stage.current!);
    return () => io.disconnect();
  }, []);

  // sound lives here and nowhere else: leave the section and it stops
  useEffect(() => { if (!inView) setMode('idle'); }, [inView]);
  useEffect(() => {
    if (mode === 'live') playLive(); else stopLive();
    if (mode === 'cycle') {
      let i = 0;
      const id = window.setInterval(() => { play(i % 8, i % 8 === 0 ? 1 : 0.75); i++; }, 380);
      return () => clearInterval(id);
    }
    if (mode !== 'live') return;
    // on the live recording every strong beat rings the picture
    const data = new Uint8Array(128);
    let raf = 0, avg = 0, last = 0;
    const tick = (now: number) => {
      const an = getAnalyser();
      if (an) {
        an.getByteFrequencyData(data);
        let e = 0;
        for (let k = 1; k < 12; k++) e += data[k];
        e /= 11;
        if (e > avg * 1.25 && e > 90 && now - last > 160) { ring(HEAD.x, HEAD.y, Math.min(1, e / 200)); last = now; }
        avg = avg * 0.92 + e * 0.08;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);
  useEffect(() => () => stopLive(), []);

  const onStageTap = (e: React.PointerEvent) => {
    unlock();
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    // high on the picture rings the treble, low rings the bass
    play(y < 0.45 ? 3 : y < 0.7 ? 2 : 1, 1, x, y);
  };

  return (
    <section id="music" className="chapter music" data-theme="night" ref={root} aria-labelledby="music-title">
      <div className="music-grid">
        <div className="music-copy">
          <h2 id="music-title" className="head" data-rise>Hear the dholak</h2>
          <p className="lead soft" data-rise>The only place on this page with sound. Tap his drum, play the eight bols of the keherwa, or listen to a live session.</p>

          <div className="music-actions" data-rise>
            <button className="btn" onClick={() => { unlock(); setMode((m) => (m === 'live' ? 'idle' : 'live')); }} aria-pressed={mode === 'live'}>
              <span className={`eq ${mode === 'live' ? 'is-on' : ''}`} aria-hidden="true"><b /><b /><b /></span>
              {mode === 'live' ? 'Pause the session' : 'Play a live session'}
            </button>
            <button className="music-alt link" onClick={() => { unlock(); setMode((m) => (m === 'cycle' ? 'idle' : 'cycle')); }} aria-pressed={mode === 'cycle'}>
              {mode === 'cycle' ? 'Stop the keherwa' : 'Let the keherwa run'}
            </button>
          </div>

          <div className="bols" role="group" aria-label="The eight bols of the keherwa" data-rise>
            {BOLS.map((b, i) => (
              <button key={i} className={`bol ${hit === i ? 'is-hit' : ''} ${i === 0 ? 'is-sam' : ''}`}
                onPointerDown={(e) => { e.preventDefault(); unlock(); play(i); }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); unlock(); play(i); } }}
                aria-label={`${b.lat}, beat ${i + 1}${i === 0 ? ', sam' : ''}`}>
                <span className="deva">{b.dev}</span>
                <span className="small">{b.lat}</span>
              </button>
            ))}
          </div>
          <p className="small soft music-note" data-rise>Sam, the first beat, lands hardest. Most Manganiyar songs ride on this eight-beat cycle.</p>
        </div>

        <div className="music-stage" data-speed="0.08">
          <div className="music-halo" aria-hidden="true" />
          <figure className="pic arch music-arch" data-reveal ref={stage} onPointerDown={onStageTap}>
            <img src="/media/stage-amber.webp" width={757} height={1400} loading="lazy"
              alt="Latif Khan alone at the dholak in amber stage light. Tap to strike the drum." />
            <div className="rings" ref={rings} aria-hidden="true" />
          </figure>
          <p className="small soft music-cap">{mode === 'live' ? 'Live, open-air session' : mode === 'cycle' ? 'Keherwa, eight beats' : 'Tap the drum'}</p>
        </div>
      </div>
    </section>
  );
}
