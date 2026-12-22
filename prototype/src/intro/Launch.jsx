import React, { useEffect, useRef } from 'react';
import Potli from '../components/Potli.jsx';
import './intro.css';

/**
 * Three bits of small food money appear, gather, and become one Potli.
 * About 4.6 seconds; any tap or key skips it.
 */
export default function Launch({ finish }) {
  const end = useRef(null);
  useEffect(() => {
    const done = () => finish(false);
    // The last animation says when it is over. The timer covers a tab that never painted.
    const el = end.current;
    const onEnd = (e) => e.target === el && done();
    el.addEventListener('animationend', onEnd);
    window.addEventListener('keydown', done);
    const t = setTimeout(done, 6500);
    return () => { clearTimeout(t); window.removeEventListener('keydown', done); el.removeEventListener('animationend', onEnd); };
  }, [finish]);
  return (
    <div className="intro" ref={end} onClick={() => finish(false)}>
      <div className="intro-a">
        <div className="intro-bits">
          <i><b>₹25</b>saved</i><i><b>₹100</b>owed to a friend</i><i><b>6 puffs</b>left at closing</i>
        </div>
        <p>Small food money never becomes a meal.</p>
      </div>
      <div className="intro-b">
        <div className="intro-potli"><Potli size={210} /></div>
        <h1>Mahina</h1>
        <p>Small money. Full month.</p>
      </div>
      <small>Student concept, not an official Swiggy product</small>
      <button className="intro-skip">Skip</button>
    </div>
  );
}
