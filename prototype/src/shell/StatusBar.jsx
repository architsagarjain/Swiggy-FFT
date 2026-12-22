import React from 'react';
import { useStore } from '../store/store.jsx';
import { fmtClockShort } from '../lib/time.js';
import { IcBattery } from '../components/Icons.jsx';

export default function StatusBar({ light }) {
  const { state } = useStore();

  return (
    <div className={`statusbar${light ? ' light' : ''}`}>
      <span className="tnum">{fmtClockShort(state.simMins)}</span>
      <span className="sb-right">
        <IcBattery />
      </span>
    </div>
  );
}
