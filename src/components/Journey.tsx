import { useRef, useState } from 'react';
import { PLACES, THOUGHT } from '../data/content';
import { useRise } from '../lib/motion';
import './Journey.css';

export default function Journey() {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  useRise(root);

  return (
    <section id="journey" className="chapter journey" data-theme="ember" ref={root} aria-labelledby="journey-title">
      <div className="jr-head">
        <h2 id="journey-title" className="head" data-rise>From Hamira to the world</h2>
        <p className="lead" data-rise>More than two hundred concerts in over eight countries. Point at a place to see the light there.</p>
      </div>

      <div className="jr-body">
        <ol className="jr-list">
          {PLACES.map((p, i) => (
            <li key={p.city} className={on === i ? 'is-on' : ''} data-rise
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOn(i); }}>
              <button onClick={() => setOn(i)} onFocus={() => setOn(i)} aria-pressed={on === i}>
                <span className="jr-city">{p.city}</span>
                <span className="jr-where small">{p.where}</span>
              </button>
              <img className="jr-thumb" src={p.img} alt="" loading="lazy" width={160} height={120} />
            </li>
          ))}
        </ol>

        <div className="jr-preview" aria-hidden="true">
          <div className="jr-frame">
            {PLACES.map((p, i) => <img key={p.city} src={p.img} alt="" loading="lazy" className={on === i ? 'is-on' : ''} />)}
          </div>
          <blockquote className="jr-quote"><p>{THOUGHT}</p><footer className="small">Latif Khan</footer></blockquote>
        </div>
      </div>
    </section>
  );
}
