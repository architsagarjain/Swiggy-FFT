import React, { useRef, useState } from 'react';
import StatusBar from './StatusBar.jsx';
import BottomNav from './BottomNav.jsx';
import Toasts from './Toasts.jsx';
import Navigator from './Navigator.jsx';
import CoachOverlay from './CoachOverlay.jsx';
import { useStore } from '../store/store.jsx';
import Launch from '../intro/Launch.jsx';

const NO_NAV = new Set([
  'payment', 'upiPin', 'processing', 'success',
  'tracking', 'spaceCheckout', 'search', 'account',
  'addaPrefs', 'dabba', 'dabbaPass', 'dabbaScan', 'dabbaReveal', 'khanaParent',
]);

const LIGHT_STATUS = new Set(['processing', 'success', 'food', 'dineout', 'scenes', 'adda', 'dabbaScan', 'dabbaReveal']);

export default function PhoneFrame() {
  const { state } = useStore();
  const top = state.stack[state.stack.length - 1];
  const showNav = !NO_NAV.has(top.screen);

  const [coachMode, setCoachMode] = useState('idle'); // 'idle' | 'active' | 'done'
  const stageRef = useRef(null);
  const phoneRef = useRef(null);
  const [launching, setLaunching] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !['skipIntro', 'adda', 'gang', 'khana'].some((k) => new URLSearchParams(location.search).has(k)),
  );

  return (
    <div ref={stageRef} className={coachMode === 'active' ? 'stage coach-active' : 'stage'}>
      <div className="stage-phone-wrap">
        <div ref={phoneRef} className="phone">
          <div className="screen-root" style={{ '--cta-bottom': showNav ? 'calc(var(--nav-h) + max(0px, env(safe-area-inset-bottom, 0px) - 6px))' : '0px' }}>
            <div className="notch" />
            <Navigator />
            <StatusBar light={LIGHT_STATUS.has(top.screen)} />
            <Toasts />
            {showNav && <BottomNav />}
            <div className={`home-ind${LIGHT_STATUS.has(top.screen) ? ' light' : ''}`} />
          </div>
        </div>
      </div>

      <CoachOverlay
        mode={coachMode}
        onModeChange={setCoachMode}
        stageRef={stageRef}
        phoneRef={phoneRef}
      />
      {launching && <Launch finish={setLaunching} />}
    </div>
  );
}
