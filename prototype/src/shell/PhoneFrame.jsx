import React, { useCallback, useRef, useState } from 'react';
import StatusBar from './StatusBar.jsx';
import BottomNav from './BottomNav.jsx';
import Toasts from './Toasts.jsx';
import Navigator from './Navigator.jsx';
import CoachOverlay from './CoachOverlay.jsx';
import VideoMode from './VideoMode.jsx';
import { savedAt } from '../lib/swiggy.js';
import { useStore } from '../store/store.jsx';
import Launch from '../intro/Launch.jsx';

const NO_NAV = new Set([
  'payment', 'upiPin', 'processing', 'success',
  'tracking', 'spaceCheckout', 'search', 'account',
  'addaPrefs', 'buy', 'potliPass', 'potliScan', 'potliReveal', 'parent',
]);

const LIGHT_STATUS = new Set(['processing', 'success', 'food', 'dineout', 'scenes', 'potliScan']);

/** Says on every screen whether what's shown is real. */
function SourceTag({ source, light }) {
  const text = { live: 'LIVE', saved: `SAVED ${savedAt || ''}`.trim() }[source] || 'SIMULATED';
  return (
    <div className={`honest${light ? ' light' : ''}`}>
      <b className={`source-tag${text === 'LIVE' ? ' live' : ''}`} data-wt="source-tag">{text}</b>
      <span data-wt="concept-tag">Student concept, not an official Swiggy product</span>
    </div>
  );
}

export default function PhoneFrame() {
  const { state } = useStore();
  const top = state.stack[state.stack.length - 1];
  const showNav = !NO_NAV.has(top.screen);

  const [coachMode, setCoachMode] = useState(() => (new URLSearchParams(location.search).has('video') ? 'video' : 'idle')); // 'idle' | 'active' | 'done' | 'video'
  const stageRef = useRef(null);
  const phoneRef = useRef(null);
  const [launching, setLaunching] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !['skipIntro', 'video', 'student', 'mahina', 'adda', 'gang', 'home', 'khana'].some((k) => new URLSearchParams(location.search).has(k)),
  );

  const videoDone = useCallback(() => setCoachMode('idle'), []);

  return (
    <div ref={stageRef} className={launching ? 'stage launching' : coachMode === 'active' ? 'stage coach-active' : 'stage'}>
      <div className="stage-phone-wrap">
        <div ref={phoneRef} className="phone">
          <div className="screen-root" style={{ '--cta-bottom': showNav ? 'calc(var(--nav-h) + max(0px, env(safe-area-inset-bottom, 0px) - 6px))' : '0px' }}>
            <div className="notch" />
            <Navigator />
            <StatusBar light={LIGHT_STATUS.has(top.screen)} />
            <SourceTag source={state.sources[top.screen]} light={LIGHT_STATUS.has(top.screen)} />
            <Toasts />
            {showNav && <BottomNav />}
            <div className={`home-ind${LIGHT_STATUS.has(top.screen) ? ' light' : ''}`} />
          </div>
        </div>
      </div>

      {coachMode === 'video' ? <VideoMode onDone={videoDone} /> : <CoachOverlay
        mode={coachMode}
        onModeChange={setCoachMode}
        stageRef={stageRef}
        phoneRef={phoneRef}
      />}
      {launching && <Launch phoneRef={phoneRef} finish={setLaunching} />}
    </div>
  );
}
