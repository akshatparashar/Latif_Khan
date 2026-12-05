import { useRef } from 'react';
import { INSTRUMENTS } from '../data/content';
import { gsap, useGSAP, reduced, useRise, useReveal } from '../lib/motion';
import './Instruments.css';

export default function Instruments() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useRise(root);
  useReveal(root);

  // desktop: the four sounds drift past like a procession as you scroll
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      if (reduced()) return;
      const el = track.current!;
      const dist = () => Math.max(0, el.scrollWidth - (el.parentElement?.clientWidth ?? 0));
      const move = gsap.to(el, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: () => '+=' + dist() * 1.1, pin: true, scrub: 0.9, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      // each card turns gently as it travels
      gsap.utils.toArray<HTMLElement>('.inst-card').forEach((c, i) => {
        gsap.fromTo(c, { rotate: i % 2 ? 3 : -3 }, { rotate: i % 2 ? -2 : 2, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } });
      });
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section className="inst" data-theme="ember" ref={root} aria-labelledby="inst-title">
      <div className="inst-side">
        <h2 id="inst-title" className="head inst-title" data-rise>What he plays</h2>
        <p className="body soft" data-rise>Drum, wood, brass and voice: the four sounds of a Manganiyar evening, all in his hands.</p>
        <p className="small soft inst-hint" aria-hidden="true">Swipe →</p>
      </div>
      <div className="inst-window">
        <div className="inst-track" ref={track}>
          {INSTRUMENTS.map((ins) => (
            <article className="inst-card" key={ins.name}>
              <figure className="pic" data-reveal>
                <img src={ins.img} alt="" loading="lazy" width={720} height={960} />
              </figure>
              <div className="inst-text">
                <h3><span>{ins.name}</span> <span className="deva">{ins.dev}</span></h3>
                <p>{ins.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
