import { useRef } from 'react';
import { STAIR, STORY, STATS } from '../data/content';
import { gsap, useGSAP, reduced, useRise, useReveal } from '../lib/motion';
import './Story.css';

export default function Story() {
  const root = useRef<HTMLElement>(null);
  useRise(root);
  useReveal(root);

  // the sentence walks down its stairs as you read
  useGSAP(() => {
    if (reduced()) return;
    gsap.from('.stair-line', {
      xPercent: -8, opacity: 0, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: '.stair', start: 'top 80%', end: 'bottom 55%', scrub: 0.6 },
    });
  }, { scope: root });

  return (
    <section id="story" className="chapter story" data-theme="wine" ref={root} aria-labelledby="story-title">
      <h2 id="story-title" className="story-title" data-rise>My story</h2>

      <div className="story-top">
        <p className="stair">
          {STAIR.map((l, i) => <span key={i} className="stair-line" style={{ ['--i' as string]: i }}>{l}</span>)}
        </p>
        <div className="story-photos">
          <div className="story-big" data-speed="0.12">
            <figure className="pic arch" data-reveal>
              <img src="/media/latif-raise.webp" width={1050} height={1400} loading="lazy" alt="Latif Khan in a saffron and indigo safa, one hand raised, singing in the desert" />
            </figure>
          </div>
          <div className="story-small" data-speed="-0.35">
            <figure className="pic" data-reveal>
              <img src="/media/night-hands.webp" width={1280} height={854} loading="lazy" alt="Hands on the dholak and the kamaicha by candlelight" />
            </figure>
          </div>
          <p className="story-cap small soft">Sung in the desert, kept by candlelight</p>
        </div>
      </div>

      <div className="story-body">
        <p className="lead" data-rise>{STORY.text}</p>
        <p className="body" data-rise>{STORY.then}</p>
      </div>

      <dl className="story-stats">
        {STATS.map((s) => (
          <div key={s.label} data-rise>
            <dt className="small">{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
