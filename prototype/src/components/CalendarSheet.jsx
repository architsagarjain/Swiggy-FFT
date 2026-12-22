import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../store/store.jsx';
import { countClasses, eventsToTimetable, nextWeek } from '../lib/calendar.js';
import { LIVE_CALENDAR, fetchGoogleEvents, loadGoogle } from '../lib/gcal.js';
import { sampleEvents } from '../data/calendar.js';
import { Sheet, CheckItem, Callout } from './UI.jsx';
import Loader from './Loader.jsx';

/** Connect Google Calendar: one tap, then the classes appear in Plan. */
export default function CalendarSheet({ open, onClose, onManual, onDone }) {
  const { dispatch } = useStore();
  const [stage, setStage] = useState('ask'); // ask | reading
  const [err, setErr] = useState('');
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => {
    if (!open) return;
    setStage('ask');
    setErr('');
    if (LIVE_CALENDAR) loadGoogle().catch((e) => alive.current && setErr(e.message));
  }, [open]);

  const save = (events, source) => {
    const timetable = eventsToTimetable(events);
    dispatch({ type: 'PLAN_CLASSES', source, timetable });
    if (!countClasses(timetable)) dispatch({ type: 'TOAST', toast: { kind: 'info', title: 'No classes next week', body: 'So any lunchtime works.' } });
    onClose();
    onDone?.();
  };
  const sample = async () => {
    setStage('reading');
    await new Promise((r) => setTimeout(r, 1300));
    if (alive.current) save(sampleEvents(nextWeek()), 'sample');
  };
  const google = async () => {
    setErr('');
    setStage('reading');
    try {
      const events = await fetchGoogleEvents(nextWeek());
      if (alive.current) save(events, 'google');
    } catch (e) {
      if (alive.current) { setErr(e.message); setStage('ask'); }
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={stage === 'ask' ? 'Connect Google Calendar' : ''}
      foot={stage === 'ask' && (
        <>
          <button className="btn block lg" data-wt="cal-allow" onClick={LIVE_CALENDAR ? google : sample}>{LIVE_CALENDAR ? 'Continue with Google' : 'Connect'}</button>
          <button className="textbtn" data-wt="cal-manual" onClick={() => { onClose(); onManual(); }}>Add classes by hand</button>
        </>
      )}
    >
      {stage === 'ask' ? (
        <div className="col gap2" style={{ paddingBottom: 6 }}>
          <CheckItem>Finds next week’s classes for you</CheckItem>
          <CheckItem>Times lunch for your breaks</CheckItem>
          <CheckItem>Can only read. It never changes your calendar</CheckItem>
          {err && <div role="alert"><Callout tone="red">{err} {LIVE_CALENDAR && <button className="c-brand" style={{ fontWeight: 700 }} onClick={sample}>Use a sample week</button>}</Callout></div>}
          {!LIVE_CALENDAR && <div className="t-bodys c4" style={{ marginTop: 6 }}>This demo reads a sample student week, so there’s nothing to sign in to.</div>}
        </div>
      ) : (
        <div style={{ padding: '26px 0 44px' }}><Loader label="Reading your classes" sub="Looking for gaps around lunch" /></div>
      )}
    </Sheet>
  );
}
