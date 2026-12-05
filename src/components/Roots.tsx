import { useRef } from 'react';
import { LINEAGE } from '../data/content';
import { useRise, useReveal } from '../lib/motion';
import './Roots.css';

const TILES = [
  { src: '/media/kamaicha.webp', w: 1000, h: 1343, pos: '50% 30%', alt: 'An old kamaicha with its bow, the bowed lute of the Manganiyar', speed: '0.1' },
  { src: '/media/duo-desert.webp', w: 1600, h: 1200, pos: '86% 50%', alt: 'A kamaicha played in the open desert', speed: '-0.06' },
  { src: '/media/latif-drum.webp', w: 1050, h: 1400, pos: '50% 35%', alt: 'Latif Khan at the dholak beneath a khejri tree', speed: '0.16' },
];

export default function Roots() {
  const root = useRef<HTMLElement>(null);
  useRise(root);
  useReveal(root);

  return (
    <section id="roots" className="chapter roots" data-theme="sand" ref={root} aria-labelledby="roots-title">
      <div className="roots-head">
        <h2 id="roots-title" className="head" data-rise>Three generations</h2>
        <div className="roots-intro" data-rise>
          <p className="lead">I am a Manganiyar, born into a community of hereditary musicians of western Rajasthan. Three generations, one rhythm.</p>
          <p className="body">Our music is not written down. It is handed from one generation to the next, from a father’s hands to a child sitting close enough to listen. My grandfather carried the kamaicha from our village to the world. I carry the rhythm that walks beside it.</p>
        </div>
      </div>

      <ol className="roots-tiles">
        {LINEAGE.map((p, i) => (
          <li key={p.name} data-speed={TILES[i].speed}>
            <figure className="pic arch" data-reveal>
              <img src={TILES[i].src} width={TILES[i].w} height={TILES[i].h} alt={TILES[i].alt} loading="lazy" style={{ objectPosition: TILES[i].pos }} />
            </figure>
            <h3>{p.name}</h3>
            <p className="small">{p.role}</p>
            <p className="small roots-craft">{p.craft}</p>
          </li>
        ))}
      </ol>

      <blockquote className="roots-quote" data-rise>
        <p>Folk music is not old. It is only handed down.</p>
      </blockquote>
    </section>
  );
}
