import { useRef } from 'react';
import { HAMIRA, CONTACT } from '../data/content';
import { gsap, useGSAP, reduced, useRise, useReveal } from '../lib/motion';
import './Hamira.css';

const NAME = 'Hamira'.split('');

export default function Hamira() {
  const root = useRef<HTMLElement>(null);
  useRise(root);
  useReveal(root);

  useGSAP(() => {
    if (reduced()) return;
    const mm = gsap.matchMedia();

    // desktop: a short, quick opening. The window widens, the village's name arrives letter by letter,
    // and two smaller pictures drift outward like things passing the car window
    mm.add('(min-width: 901px)', () => {
      gsap.timeline({ scrollTrigger: { trigger: '.ham-stage', start: 'top top', end: '+=65%', pin: true, scrub: 0.4, anticipatePin: 1 } })
        .fromTo('.ham-frame', { clipPath: 'inset(14% 34% 12% 34% round 999px 999px 28px 28px)' }, { clipPath: 'inset(3% 2.5% 3% 2.5% round 28px 28px 28px 28px)', ease: 'power3.inOut', duration: 1 })
        .fromTo('.ham-frame img', { scale: 1.3 }, { scale: 1, ease: 'power3.inOut', duration: 1 }, 0)
        .fromTo('.ham-drift-1', { xPercent: 0, yPercent: 0, rotate: -8 }, { xPercent: -140, yPercent: -60, rotate: -18, opacity: 0, ease: 'power2.in', duration: 0.8 }, 0)
        .fromTo('.ham-drift-2', { xPercent: 0, yPercent: 0, rotate: 7 }, { xPercent: 140, yPercent: 50, rotate: 16, opacity: 0, ease: 'power2.in', duration: 0.8 }, 0)
        .fromTo('.ham-letter', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, ease: 'expo.out', duration: 0.5 }, 0.45)
        .fromTo('.ham-coords', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 }, 0.8);
    });

    mm.add('(max-width: 900px)', () => {
      gsap.fromTo('.ham-frame', { clipPath: 'inset(6% 12% 6% 12% round 999px 999px 24px 24px)' }, { clipPath: 'inset(0% 3% 0% 3% round 22px 22px 22px 22px)', ease: 'none', scrollTrigger: { trigger: '.ham-stage', start: 'top 85%', end: 'top 15%', scrub: true } });
      gsap.fromTo('.ham-frame img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.ham-stage', scrub: true } });
      gsap.fromTo('.ham-letter', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.ham-name', start: 'top 92%', once: true } });
    });

    // the sun crosses the sky as you read through the day
    const arc = root.current!.querySelector<SVGPathElement>('.ham-arc path');
    if (arc) {
      const len = arc.getTotalLength();
      const sun = root.current!.querySelector<HTMLElement>('.ham-sun')!;
      const svg = arc.ownerSVGElement!;
      const place = (p: number) => {
        const pt = arc.getPointAtLength(len * p);
        const box = svg.viewBox.baseVal;
        sun.style.left = `${(pt.x / box.width) * 100}%`;
        sun.style.top = `${(pt.y / box.height) * 100}%`;
      };
      place(0);
      gsap.fromTo(arc, { strokeDashoffset: len, strokeDasharray: len }, {
        strokeDashoffset: 0, ease: 'none',
        scrollTrigger: { trigger: '.ham-day', start: 'top 75%', end: 'bottom 60%', scrub: 0.5, onUpdate: (s) => place(s.progress) },
      });
    }
    gsap.from('.ham-step', { y: 60, opacity: 0, stagger: 0.12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.ham-steps', start: 'top 85%', once: true } });

    return () => mm.revert();
  }, { scope: root });

  return (
    <section id="hamira" className="hamira" data-theme="sand" ref={root} aria-labelledby="ham-title">
      <div className="ham-stage">
        <div className="ham-drift ham-drift-1" aria-hidden="true">
          <div className="pic"><img src="/media/duo-desert.webp" alt="" width={1600} height={1200} loading="lazy" /></div>
        </div>
        <div className="ham-drift ham-drift-2" aria-hidden="true">
          <div className="pic arch"><img src="/media/kamaicha.webp" alt="" width={1000} height={1343} loading="lazy" /></div>
        </div>

        <div className="ham-frame">
          <img src="/media/duo-tree.webp" width={1600} height={1200} loading="lazy"
            alt="Latif Khan and Sawai Khan playing under a khejri tree in the desert near Hamira" />
        </div>

        <div className="ham-name">
          <h2 id="ham-title" aria-label="Hamira">
            {NAME.map((c, i) => <span key={i} className="ham-letter-wrap" aria-hidden="true"><span className="ham-letter">{c}</span></span>)}
          </h2>
          <p className="small ham-coords">{CONTACT.coords} · Jaisalmer, Rajasthan</p>
        </div>
      </div>

      <div className="chapter ham-body">
        <div className="ham-intro">
          <p className="lead" data-rise>{HAMIRA.text}</p>
          <p className="body soft" data-rise>The village tour is curated by Tunes of Dunes, Jaisalmer, for private visits and small groups. <a className="link" href="https://tunesofdunes.com" target="_blank" rel="noreferrer">tunesofdunes.com</a></p>
        </div>

        <div className="ham-day">
          <h3 className="ham-day-title" data-rise>A day in Hamira</h3>
          <div className="ham-sky" aria-hidden="true">
            <svg className="ham-arc" viewBox="0 0 1000 220" preserveAspectRatio="none">
              <path d="M10 210 C 250 -40, 750 -40, 990 210" fill="none" />
            </svg>
            <span className="ham-sun" />
          </div>
          <ol className="ham-steps">
            {HAMIRA.day.map((d) => (
              <li key={d.title} className="ham-step">
                <div className={`pic ham-step-pic is-${d.shape}`}><img src={d.img} alt="" loading="lazy" width={600} height={600} /></div>
                <p className="small ham-when">{d.when}</p>
                <h4>{d.title}</h4>
                <p className="small soft">{d.text}</p>
              </li>
            ))}
          </ol>
          <p className="small soft ham-note">Activities change with the season and are confirmed with each visit.</p>
        </div>
      </div>
    </section>
  );
}
