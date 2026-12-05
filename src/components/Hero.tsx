import { useEffect, useRef } from 'react';
import { HERO } from '../data/content';
import { gsap, useGSAP, reduced, goTo } from '../lib/motion';
import './Hero.css';

export default function Hero({ entered }: { entered: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (!entered) return;
    const q = gsap.utils.selector(root);
    if (reduced()) { gsap.set(q('[data-in]'), { opacity: 1 }); return; }
    gsap.timeline({ delay: 0.05 })
      .fromTo(q('.hero-sun'), { scale: 0.55, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.2, ease: 'expo.out' })
      .fromTo(q('.hero-arch'), { y: 90, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 1.8, ease: 'expo.out' }, 0.05)
      .fromTo(q('.hero-arch img'), { scale: 1.3 }, { scale: 1, duration: 2.4, ease: 'expo.out' }, 0.05)
      .fromTo(q('.hero-word > span'), { yPercent: 110 }, { yPercent: 0, duration: 1.3, stagger: 0.1, ease: 'expo.out' }, 0.25)
      .fromTo(q('.hero-small'), { opacity: 0, y: 60, rotate: 4 }, { opacity: 1, y: 0, rotate: -6, duration: 1.6, ease: 'expo.out' }, 0.55)
      .fromTo(q('.hero-line, .hero-foot, .hero-deva'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 0.7);

    // leaving: the window drifts up, the name lifts faster, the sun grows
    const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to(q('.hero-arch'), { yPercent: -10, ease: 'none', scrollTrigger: st });
    gsap.to(q('.hero-name'), { yPercent: -45, ease: 'none', scrollTrigger: st });
    gsap.to(q('.hero-small'), { yPercent: -60, ease: 'none', scrollTrigger: st });
    gsap.to(q('.hero-sun'), { scale: 1.35, ease: 'none', scrollTrigger: st });
  }, { scope: root, dependencies: [entered] });

  // depth: the pieces sit at different distances and answer the pointer
  useEffect(() => {
    const el = root.current;
    if (!el || reduced() || !window.matchMedia('(pointer: fine)').matches) return;
    const layers = [...el.querySelectorAll<HTMLElement>('[data-depth]')].map((n) => ({
      d: parseFloat(n.dataset.depth!),
      x: gsap.quickTo(n, 'x', { duration: 1.4, ease: 'power3' }),
      y: gsap.quickTo(n, 'y', { duration: 1.4, ease: 'power3' }),
    }));
    const move = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
      layers.forEach((l) => { l.x(nx * l.d * 60); l.y(ny * l.d * 40); });
    };
    el.addEventListener('pointermove', move);
    return () => el.removeEventListener('pointermove', move);
  }, []);

  return (
    <section id="top" className="hero" data-theme="night" ref={root} aria-labelledby="hero-title">
      <div className="hero-stage" aria-hidden="false">
        <div className="hero-sun-wrap" data-depth="0.3"><div className="hero-sun" data-in /></div>

        <div className="hero-arch-wrap" data-depth="0.6">
          <figure className="pic arch hero-arch" data-in>
            <img src={HERO.img} width={1080} height={1343} fetchPriority="high"
              alt="Latif Khan in a striped safa and white kurta, holding his dholak in the Thar desert" />
          </figure>
          <p className="hero-deva deva" aria-hidden="true">लतीफ़ ख़ान</p>
        </div>

        <div className="hero-small-wrap" data-depth="1.2">
          <figure className="pic hero-small" data-in>
            <img src="/media/night-hands.webp" width={1280} height={854} alt="Hands on the dholak and kamaicha by candlelight" />
          </figure>
        </div>
      </div>

      <div className="hero-copy">
        <h1 id="hero-title" className="hero-name">
          <span className="hero-word"><span>Latif</span></span>
          <span className="hero-word"><span>Khan</span></span>
        </h1>
        <p className="hero-line" data-in>{HERO.line}</p>
      </div>

      <div className="hero-foot small" data-in>
        <span>Grandson of Padma Shri Sakar Khan</span>
        <span className="hero-where">Hamira · Thar desert</span>
        <a href="#story" onClick={(e) => { e.preventDefault(); goTo('story'); }} className="hero-down">
          Scroll <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}
