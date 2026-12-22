import React from 'react';
import { useStore } from '../store/store.jsx';
import { fmtClockShort } from '../lib/time.js';
import { TIMES } from '../screens/adda/Potli.jsx';
import { IcBattery } from '../components/Icons.jsx';

export default function StatusBar({ light }) {
  const { state } = useStore();
  // Collecting a Potli shows its pickup time. The demo clock itself stays put, so ordering doesn't close.
  const screen = state.stack.at(-1)?.screen;
  const last = state.adda.potlis.at(-1);
  const atGate = ['potliPass', 'potliScan', 'potliReveal'].includes(screen) && last && last.phase !== 'claimed' && !last.late;

  return (
    <div className={`statusbar${light ? ' light' : ''}`}>
      <span className="tnum">{fmtClockShort(atGate ? Math.max(state.simMins, TIMES.pickup) : state.simMins)}</span>
      <span className="sb-right">
        <IcBattery />
      </span>
    </div>
  );
}
