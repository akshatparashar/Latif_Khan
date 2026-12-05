import { useEffect, useRef } from 'react';
import { PRINTS, MOMENTS } from '../data/content';
import Honours from './Honours';
import { gsap, useGSAP, reduced, useRise, useReveal } from '../lib/motion';
import './Stage.css';

const DEPTH = ['0.5', '-0.3', '0.25', '-0.55', '0.7'];

export default function Stage() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  useRise(root);
  useReveal(root);

  useGSAP(() => {
    if (reduced()) return;
    // the film opens wider as it reaches the middle of the screen
    gsap.fromTo('.stage-film .pic', { scale: 0.86 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.stage-film', start: 'top bottom', end: 'center center', scrub: true } });
    gsap.to('.moments-track', { xPercent: -35, ease: 'none', scrollTrigger: { trigger: '.moments', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
  }, { scope: root });

  // the stage film plays only while it is on screen, always muted
  useEffect(() => {
    const v = video.current!;
    if (reduced()) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) void v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <section id="stage" className="chapter stage" data-theme="saffron" ref={root} aria-labelledby="stage-title">
      <div className="stage-top">
        <div className="stage-center">
          <h2 id="stage-title" className="stage-title" data-rise>On stage</h2>
          <p className="lead stage-lead" data-rise>Festival stages, concert halls and garden nights lit by candles. From Hamira’s courtyards to the world’s great stages.</p>
        </div>
        {PRINTS.map((p, i) => (
          <div className={`float float-${i + 1}`} key={p.src} data-speed={DEPTH[i]}>
            <figure className={`pic ${p.shape === 'arch' ? 'arch' : ''}`} data-reveal>
              <img src={p.src} width={p.w} height={p.h} alt={p.alt} loading="lazy" />
            </figure>
          </div>
        ))}
      </div>

      <figure className="stage-film" data-rise>
        <div className="pic">
          <video ref={video} src="/media/stage-loop.mp4" poster="/media/stage-loop.webp" muted loop playsInline preload="none"
            aria-label="Latif Khan's ensemble on a concert stage under amber lights and haze" />
        </div>
        <figcaption className="small soft">A concert hall in amber light and haze, the ensemble seated in a row.</figcaption>
      </figure>

      <div className="moments" aria-label="Moments from concerts">
        <ul className="moments-track">
          {[...MOMENTS, ...MOMENTS].map((m, i) => (
            <li key={i} aria-hidden={i >= MOMENTS.length}>
              <div className="pic"><img src={m.src} alt={i < MOMENTS.length ? m.caption : ''} loading="lazy" width={640} height={440} /></div>
              <p className="small">{m.caption}</p>
            </li>
          ))}
        </ul>
      </div>

      <Honours />
    </section>
  );
}
