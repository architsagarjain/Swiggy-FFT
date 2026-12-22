import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { CHAPTERS, buildCoachSteps, returnTo, setUp } from './CoachSteps.js';
import Potli from '../components/Potli.jsx';
import Jar from '../components/Jar.jsx';
import { SWIGGY_PIN } from '../intro/Launch.jsx';
import coin from '../assets/coin.webp';
import FeatureCard, { FEATURES, MaAsks } from './FeatureCard.jsx';

function getScreenRoot() {
  return document.querySelector('.screen-root');
}

function getActiveScreenEl(expectedScreen) {
  const root = getScreenRoot();
  if (!root) return null;
  if (expectedScreen) {
    const list = root.querySelectorAll(`[data-screen="${expectedScreen}"]`);
    return list.length ? list[list.length - 1] : null;
  }
  const all = root.querySelectorAll('[data-screen]');
  return all.length ? all[all.length - 1] : root;
}

function getActiveScreenName() {
  const root = getScreenRoot();
  if (!root) return null;
  const all = root.querySelectorAll('[data-screen]');
  return all.length ? all[all.length - 1].getAttribute('data-screen') : null;
}

export function findElement(selector, expectedScreen) {
  const root = getScreenRoot();
  if (!root || !selector) return null;
  const scope = getActiveScreenEl(expectedScreen);
  const filterVis = (nodes) =>
    Array.from(nodes).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 4 && r.height > 4;
    });

  let matches = scope ? filterVis(scope.querySelectorAll(selector)) : [];
  if (!matches.length && (!expectedScreen || getActiveScreenName() === expectedScreen)) {
    const nav = root.querySelector('.bottomnav');
    if (nav) matches = filterVis(nav.querySelectorAll(selector));
  }
  return matches.length ? matches[matches.length - 1] : null;
}

function getVerticalScrollParent(el) {
  let node = el?.parentElement;
  while (node && !node.classList.contains('screen-root')) {
    if (node.classList.contains('sheet-body') || node.classList.contains('body')) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

function getHorizontalScrollParent(el) {
  let node = el?.parentElement;
  while (node && !node.classList.contains('screen-root')) {
    if (
      (node.classList.contains('hscroll') || node.scrollWidth > node.clientWidth + 6) &&
      !node.classList.contains('body') &&
      !node.classList.contains('sheet-body')
    ) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

function animateScrollProp(container, prop, dest, dur = 340) {
  const start = container[prop];
  if (Math.abs(dest - start) < 6) return Promise.resolve();
  return new Promise((resolve) => {
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      container[prop] = start + (dest - start) * eased;
      if (p < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

export async function smoothScrollIntoView(el) {
  // 1. Scroll horizontal shelf (.hscroll) smoothly if element is offscreen left/right
  const hParent = getHorizontalScrollParent(el);
  if (hParent) {
    const hr = hParent.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    const padX = 14;
    if (er.left < hr.left + padX || er.right > hr.right - padX) {
      const scaleX = hr.width / (hParent.clientWidth || hr.width) || 1;
      const deltaX = (er.left - hr.left + er.width / 2 - hr.width / 2) / scaleX;
      const maxX = Math.max(0, hParent.scrollWidth - hParent.clientWidth);
      const destX = Math.max(0, Math.min(maxX, hParent.scrollLeft + deltaX));
      await animateScrollProp(hParent, 'scrollLeft', destX, 320);
    }
  }

  // 2. Scroll vertical body/sheet container smoothly if element is offscreen top/bottom
  const vParent = getVerticalScrollParent(el);
  if (vParent) {
    const vr = vParent.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    const padTop = vParent.classList.contains('sheet-body') ? 22 : 92;
    const padBottom = vParent.classList.contains('sheet-body') ? 24 : 112;
    if (er.top < vr.top + padTop || er.bottom > vr.bottom - padBottom) {
      const scaleY = vr.height / (vParent.clientHeight || vr.height) || 1;
      const deltaY = (er.top - vr.top + er.height / 2 - vr.height / 2) / scaleY;
      const maxY = Math.max(0, vParent.scrollHeight - vParent.clientHeight);
      const destY = Math.max(0, Math.min(maxY, vParent.scrollTop + deltaY));
      await animateScrollProp(vParent, 'scrollTop', destY, 360);
    }
  }
}

function rectChanged(a, b) {
  if (!a && !b) return false;
  if (!a || !b) return true;
  return (
    Math.abs(a.left - b.left) > 0.7 ||
    Math.abs(a.top - b.top) > 0.7 ||
    Math.abs(a.width - b.width) > 0.7 ||
    Math.abs(a.height - b.height) > 0.7
  );
}

/** Beside the phone: each way in, and the tour chapter it plays. */
const WAYS = [
  ['Gullak', 'Sets money aside for tight days', <Jar key="a" rows={4} size={138} />],
  ['Split', 'Clears what you owe friends', <span key="b" className="way-coins"><img src={coin} alt="" /><img src={coin} alt="" /></span>],
  ['Potli', 'A surprise meal at your hostel gate', <Potli key="c" size={168} stage={3} />],
  ['Khana Khaya?', 'Lets Ma pay for dinner', <MaAsks key="d" size={176} />],
];

export default function CoachOverlay({ mode, onModeChange, stageRef, phoneRef }) {
  const { state, dispatch } = useStore();
  const stateRef = useRef(state);
  stateRef.current = state;
  // Ask the app which screen is up, not the page: a screen that's still sliding away is there too.
  const topScreen = () => stateRef.current.stack.at(-1).screen;
  const steps = useMemo(buildCoachSteps, []);
  const [stepIdx, setStepIdx] = useState(0);
  const [settledKey, setSettledKey] = useState('');
  const [layout, setLayout] = useState(null); // { stageW, stageH, phone, target }
  const [clickedTarget, setClickedTarget] = useState(false);

  const stepIdxRef = useRef(0);
  stepIdxRef.current = stepIdx;

  const cursorElRef = useRef(null);
  const lastCursorPosRef = useRef({ x: 320, y: 240 });
  const targetArrivedAtRef = useRef(0);
  const travelFromRef = useRef({ x: 320, y: 240 });
  const enteredStepRef = useRef('');
  const advancingRef = useRef(false);

  const step = steps[stepIdx] || steps[0];
  // The title card between chapters: { idx, key, before }. The tour holds still while it's up.
  const [card, setCard] = useState(null);
  const cardRef = useRef(null);
  const skippedRef = useRef('');
  const [visit, setVisit] = useState(0); // goes up to find and scroll to the target again
  const isActive = mode === 'active' && !card;
  const currentStepKey = `${stepIdx}-${step?.id || ''}`;
  const isSettled = isActive && settledKey === currentStepKey;

  /** Change the step and the screen, usually while a title card's cloth hides the phone. */
  const enterChapter = useCallback((idx, before) => {
    const s = steps[idx];
    before?.();
    if (s.onEnter) s.onEnter(dispatch, stateRef.current);
    else returnTo(s.screen, stateRef.current, dispatch);
    enteredStepRef.current = `${idx}-${s.id}`;
    advancingRef.current = false;
    skippedRef.current = '';
    setClickedTarget(false);
    setStepIdx(idx);
  }, [dispatch, steps]);

  const showCard = useCallback((idx, before) => {
    if (cardRef.current) return;
    if (!FEATURES[steps[idx].act]) { // the first chapter opens straight on the phone
      enterChapter(idx, before);
      advancingRef.current = true;
      setTimeout(() => { advancingRef.current = false; }, 700);
      return;
    }
    cardRef.current = { idx, before, key: `card-${performance.now()}` };
    setCard(cardRef.current);
  }, [enterChapter, steps]);

  const cardCovered = useCallback(() => enterChapter(cardRef.current.idx, cardRef.current.before), [enterChapter]);

  const cardDone = useCallback(() => { cardRef.current = null; setCard(null); }, []);

  /** Go to a step, with a title card if that crosses into another chapter. */
  const goTo = useCallback((idx) => {
    if (idx >= steps.length) onModeChange('done');
    else if (steps[idx].act !== steps[stepIdxRef.current].act) showCard(idx);
    else setStepIdx(idx);
  }, [onModeChange, showCard, steps]);

  /** Start from the top, or from one chapter with everything before it already set up. */
  const startTour = useCallback((chapter = 0) => {
    showCard(steps.findIndex((s) => s.act === CHAPTERS[chapter]), () => {
      dispatch({ type: 'RESET' });
      setUp(CHAPTERS[chapter], dispatch);
      onModeChange('active');
    });
  }, [dispatch, onModeChange, showCard, steps]);

  const exitTour = useCallback(() => {
    onModeChange('idle');
  }, [onModeChange]);

  /** This step can't be done, so go on to the next chapter. */
  const leaveChapter = useCallback(() => {
    if (cardRef.current) return;
    const { act } = steps[stepIdxRef.current];
    const next = steps.findIndex((s, i) => i > stepIdxRef.current && s.act !== act);
    goTo(next < 0 ? steps.length : next);
  }, [goTo, steps]);

  /** `from` is the step being finished: a second tap on a fading "Got it" must not finish the next one too. */
  const advanceStep = useCallback((from) => {
    if (advancingRef.current || cardRef.current || from !== stepIdxRef.current) return;
    advancingRef.current = true;
    setClickedTarget(false);
    setTimeout(() => {
      advancingRef.current = false;
      goTo(from + 1);
    }, 80);
  }, [goTo]);

  /** Skip does the step for you, so the next screen is never empty. */
  const skipStep = useCallback(async () => {
    const at = stepIdxRef.current;
    const s = steps[at];
    if (skippedRef.current === s.id) return; // already on it
    skippedRef.current = s.id;
    setTimeout(() => { if (skippedRef.current === s.id) skippedRef.current = ''; }, 3000);
    if (s.infoOnly) { advanceStep(at); return; }
    for (let n = 0; n < 40 && stepIdxRef.current === at && !cardRef.current; n++) {
      const el = topScreen() === s.screen && findElement(s.target, s.screen);
      if (el && !el.disabled) { el.click(); return; }
      await new Promise((r) => setTimeout(r, 70));
    }
    if (stepIdxRef.current !== at) return;
    if (topScreen() === s.screen && !findElement(s.target, s.screen)) leaveChapter();
    else advanceStep(at);
  }, [advanceStep, leaveChapter, steps]);

  // Run optional non-navigating step hook (e.g., simulate peer joins on Tracking)
  useEffect(() => {
    if (!isActive || !step) return;
    if (enteredStepRef.current === currentStepKey) return;
    enteredStepRef.current = currentStepKey;
    setClickedTarget(false);
    if (typeof step.onEnter === 'function') {
      const t = setTimeout(() => step.onEnter(dispatch, state), 350);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, currentStepKey]);

  // Track real clicks on the active target element
  useEffect(() => {
    if (!isActive || !step || step.infoOnly) return undefined;

    const onCaptureClick = (e) => {
      const targetEl = findElement(step.target, step.screen);
      if (!targetEl) return;
      if (targetEl === e.target || targetEl.contains(e.target)) {
        setClickedTarget(true);
      }
    };

    document.addEventListener('click', onCaptureClick, true);
    return () => document.removeEventListener('click', onCaptureClick, true);
  }, [isActive, step]);

  // Evaluate completion condition strictly whenever state, screen, or click updates
  useEffect(() => {
    if (!isActive || !step || step.infoOnly) return undefined;
    const timer = setInterval(() => {
      if (advancingRef.current) return;
      const activeScreen = topScreen();
      const ok = step.isDone?.({
        state,
        activeScreen,
        findEl: findElement,
        clickedTarget,
      });
      if (ok) {
        clearInterval(timer);
        advanceStep(stepIdxRef.current);
      }
    }, 80);

    return () => clearInterval(timer);
  }, [isActive, step, state, clickedTarget, advanceStep]);

  /** Back to the last step that can be shown again. One that's already done would only jump forward. */
  const prevStep = useCallback(() => {
    const done = (s) => s.isDone?.({ state: stateRef.current, activeScreen: s.screen, findEl: () => null });
    let at = stepIdxRef.current - 1;
    while (at > 0 && done(steps[at])) at -= 1;
    skippedRef.current = '';
    if (at < 0) return;
    if (steps[at].act !== steps[stepIdxRef.current].act) { showCard(at); return; }
    advancingRef.current = true; // let the old screen slide away before judging the step
    setTimeout(() => { advancingRef.current = false; }, 700);
    returnTo(steps[at].screen, stateRef.current, dispatch);
    setStepIdx(at);
  }, [dispatch, showCard, steps]);

  // Never get stuck. If the person wanders off, bring the phone back to this step.
  // If the step can't happen (nothing suits their allergies, say), go on to the next chapter.
  useEffect(() => {
    if (!isActive || !step) return undefined;
    let away = 0;
    let missing = 0;
    let covered = 0;
    const timer = setInterval(() => {
      if (advancingRef.current) return;
      if (topScreen() !== step.screen) {
        missing = 0;
        away += 1;
        setSettledKey('');
        // Tapping ahead of a "Got it" step counts: carry on from there.
        const at = stepIdxRef.current + 1;
        if (away === 2 && step.infoOnly && steps[at]?.isDone?.({ state: stateRef.current, activeScreen: topScreen(), findEl: findElement })) {
          goTo(at + 1);
          return;
        }
        if (away % 6 === 0) returnTo(step.screen, stateRef.current, dispatch);
        return;
      }
      const el = findElement(step.target, step.screen);
      if (away) setVisit((v) => v + 1);
      away = 0;
      // Scrolled out of sight or under the tab bar: bring it back, once.
      const r = el?.getBoundingClientRect();
      const hit = el && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      covered = !el || (hit && (el.contains(hit) || hit.contains(el))) ? 0 : covered + 1;
      if (covered === 6) setVisit((v) => v + 1);
      missing = el ? 0 : missing + 1;
      if (missing < 14) return;
      leaveChapter();
    }, 250);
    return () => clearInterval(timer);
  }, [isActive, step, steps, dispatch, goTo, leaveChapter]);

  // Locate target, settle horizontal & vertical scroll cleanly BEFORE revealing callout/cursor
  useEffect(() => {
    if (!isActive || !step) {
      setSettledKey('');
      return undefined;
    }

    let cancelled = false;
    setSettledKey('');

    const locateAndSettle = async () => {
      let attempt = 0;
      while (!cancelled) {
        const el = topScreen() === step.screen && findElement(step.target, step.screen);
        if (el) {
          // Wait for Navigator slide/modal spring transition to stop moving the element
          let stableCount = 0;
          let prevR = el.getBoundingClientRect();
          for (let f = 0; f < 14 && !cancelled; f++) {
            await new Promise((r) => setTimeout(r, 32));
            const curR = el.getBoundingClientRect();
            const d =
              Math.abs(curR.left - prevR.left) +
              Math.abs(curR.top - prevR.top) +
              Math.abs(curR.width - prevR.width) +
              Math.abs(curR.height - prevR.height);
            prevR = curR;
            if (d < 0.8 && curR.width > 4 && curR.height > 4) {
              stableCount += 1;
              if (stableCount >= 2) break;
            } else {
              stableCount = 0;
            }
          }
          if (cancelled) return;
          await smoothScrollIntoView(el);
          await new Promise((r) => setTimeout(r, 70));
          if (cancelled) return;
          travelFromRef.current = { ...lastCursorPosRef.current };
          targetArrivedAtRef.current = performance.now();
          setSettledKey(currentStepKey);
          return;
        }
        attempt += 1;
        await new Promise((r) => setTimeout(r, attempt < 40 ? 70 : 180));
      }
    };

    locateAndSettle();
    return () => {
      cancelled = true;
    };
  }, [isActive, currentStepKey, step, visit]);

  // Dismiss any top toast if it physically sits over a top-band clickable target
  useEffect(() => {
    if (!isSettled || !layout?.target || !layout?.phone || step?.infoOnly) return;
    if (layout.target.top < layout.phone.top + 170 && state.toasts.length > 0) {
      state.toasts.forEach((t) => dispatch({ type: 'DISMISS_TOAST', id: t.id }));
    }
  }, [isSettled, layout?.target?.top, layout?.phone?.top, step?.infoOnly, state.toasts, dispatch]);

  // Continuous live measurement loop (clamps ring inside phone frame cleanly)
  useEffect(() => {
    if (!isActive || !step || !isSettled) {
      if (!isActive) setLayout(null);
      return undefined;
    }

    let rafId = 0;
    let prev = null;

    const measure = () => {
      const stageEl = stageRef?.current;
      const phoneEl = phoneRef?.current;
      if (stageEl && phoneEl) {
        const sr = stageEl.getBoundingClientRect();
        const pr = phoneEl.getBoundingClientRect();
        const phone = {
          left: pr.left - sr.left,
          top: pr.top - sr.top,
          width: pr.width,
          height: pr.height,
          right: pr.right - sr.left,
          bottom: pr.bottom - sr.top,
        };
        const targetEl = findElement(step.target, step.screen);
        let target = null;
        if (targetEl) {
          const tr = targetEl.getBoundingClientRect();
          if (tr.width > 4 && tr.height > 4) {
            const rawLeft = tr.left - sr.left;
            const rawTop = tr.top - sr.top;
            const rawRight = tr.right - sr.left;
            const rawBottom = tr.bottom - sr.top;
            const padX = sr.width <= 460 ? 2 : 12;
            const padY = sr.width <= 460 ? 2 : 14;
            const left = Math.max(phone.left + padX, rawLeft);
            const top = Math.max(phone.top + padY, rawTop);
            const right = Math.min(phone.right - padX, rawRight);
            const bottom = Math.min(phone.bottom - padY, rawBottom);
            const width = Math.max(24, right - left);
            const height = Math.max(24, bottom - top);
            target = {
              left,
              top,
              width,
              height,
              right: left + width,
              bottom: top + height,
              cx: left + width / 2,
              cy: top + height / 2,
            };
          }
        }

        const next = { stageW: sr.width, stageH: sr.height, phone, target };
        const changed =
          !prev ||
          Math.abs(prev.stageW - next.stageW) > 1 ||
          Math.abs(prev.stageH - next.stageH) > 1 ||
          rectChanged(prev.phone, next.phone) ||
          rectChanged(prev.target, next.target);

        if (changed) {
          prev = next;
          setLayout(next);
        }
      }
      rafId = requestAnimationFrame(measure);
    };

    rafId = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, isSettled, step, stageRef, phoneRef]);

  // Smooth 60fps cursor glide -> gentle perimeter circling animation via direct DOM transform
  useEffect(() => {
    if (!isActive || !isSettled || !layout?.target) return undefined;
    let rafId = 0;
    const t = layout.target;
    const rx = t.width <= 130 ? Math.min(54, t.width / 2 + 10) : Math.min(34, t.width * 0.22);
    const ry = t.height <= 90 ? Math.min(34, t.height / 2 + 9) : Math.min(24, t.height * 0.28);
    const anchorX = t.width <= 130 ? t.cx : Math.min(t.right - 28, t.cx + Math.min(54, t.width * 0.16));
    const anchorY = t.cy;

    const frame = (now) => {
      const el = cursorElRef.current;
      if (el) {
        const elapsed = now - targetArrivedAtRef.current;
        const travelDur = 360;
        let x;
        let y;
        if (elapsed < travelDur) {
          const p = Math.max(0, elapsed / travelDur);
          const eased = 1 - Math.pow(1 - p, 3);
          const destX = anchorX + rx;
          const destY = anchorY;
          x = travelFromRef.current.x + (destX - travelFromRef.current.x) * eased;
          y = travelFromRef.current.y + (destY - travelFromRef.current.y) * eased;
        } else {
          const angle = ((elapsed - travelDur) / 1650) * Math.PI * 2;
          x = anchorX + Math.cos(angle) * rx;
          y = anchorY + Math.sin(angle) * ry;
        }
        lastCursorPosRef.current = { x, y };
        el.style.transform = `translate3d(${(x - 4).toFixed(1)}px, ${(y - 4).toFixed(1)}px, 0)`;
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, isSettled, layout?.target]);

  const totalSteps = steps.length;
  const pct = Math.round(((stepIdx + 1) / totalSteps) * 100);

  const cardEl = card && (
    <FeatureCard key={card.key} name={steps[card.idx].act} onCovered={cardCovered} onDone={cardDone} />
  );
  if (card && mode === 'active') return <>{cardEl}</>;

  // ---------------- Idle / Completed Launcher ----------------
  if (!isActive) {
    return (
      <>
        <div className={`coach-launcher${!['food', 'instamart', 'dineout', 'scenes'].includes(state.stack.at(-1).screen) ? ' tucked' : ''}`} aria-label="About Student Mode">
          <div className="land-logo"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d={SWIGGY_PIN} fill="currentColor" /></svg></span>Swiggy</div>
          <h1>Student<br />Mode</h1>
          <p>Small money. Full month.</p>
          <div className="land-go">
            <button className="coach-start-btn" onClick={() => startTour(0)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5.2v13.6c0 .7.8 1.1 1.4.8l10.8-6.8c.5-.3.5-1.1 0-1.5L9.4 4.4c-.6-.3-1.4.1-1.4.8z" />
              </svg>
              <span className="coach-start-label">{mode === 'done' ? 'Replay' : 'Start Tour'}</span>
            </button>
            <button className="land-video" data-wt="video-mode" title="Plays the two-minute video by itself. Press any key to stop." onClick={() => onModeChange('video')}>Video mode</button>
          </div>
          <div className="land-more">
            {['She goes back', 'Behind the scenes'].map((c) => <button key={c} onClick={() => startTour(CHAPTERS.indexOf(c))}>{c}</button>)}
          </div>
        </div>

        <div className="stage-ways">
          {WAYS.map(([c, line, art]) => (
            <button key={c} onClick={() => startTour(CHAPTERS.indexOf(c))}>
              <span className="way-art">{art}</span><b>{c}</b><i>{line}</i>
            </button>
          ))}
        </div>
        {cardEl}
      </>
    );
  }

  // ---------------- Geometry for Floating Callout & Curved SVG Arrow ----------------
  const stageW = layout?.stageW || 1280;
  const stageH = layout?.stageH || 840;
  const isDesktop = stageW > 960;
  const phone = layout?.phone;
  const target = isSettled ? layout?.target : null;

  let cardSide = step.side || 'left';
  let cardW = 300;
  let cardLeft = 24;
  let cardTop = 140;
  let arrowPath = '';

  const showOverlay = Boolean(isDesktop && phone && target);
  if (showOverlay) {
    const leftSpace = phone.left;
    const rightSpace = stageW - phone.right;
    if (cardSide === 'right' && rightSpace < 275 && leftSpace >= 275) cardSide = 'left';
    if (cardSide === 'left' && leftSpace < 275 && rightSpace >= 275) cardSide = 'right';

    const avail = cardSide === 'left' ? leftSpace : rightSpace;
    cardW = Math.min(312, Math.max(220, avail - 58));

    cardLeft =
      cardSide === 'left'
        ? Math.max(20, phone.left - cardW - 44)
        : Math.min(stageW - cardW - 20, phone.right + 44);

    const estCardH = step.infoOnly ? 204 : 168;
    const minTop = cardSide === 'left' ? 132 : 28;
    cardTop = Math.max(minTop, Math.min(stageH - estCardH - 22, target.cy - estCardH / 2));

    const anchorX = cardSide === 'left' ? cardLeft + cardW : cardLeft;
    const anchorY = cardTop + estCardH * 0.48;
    const endX = cardSide === 'left' ? target.left - 8 : target.right + 8;
    const endY = target.cy;
    const dx = endX - anchorX;
    const c1x = anchorX + dx * 0.54;
    const c1y = anchorY;
    const c2x = endX - dx * 0.42;
    const c2y = endY;
    arrowPath = `M ${anchorX.toFixed(1)} ${anchorY.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;
  }

  const mobileDockTop = !isDesktop && Boolean(target && target.cy > stageH * 0.5);

  return (
    <>
      {/* Minimal Top-Left Progress HUD (on mobile, moves to bottom when target is in upper half) */}
      <div className={`coach-hud${!isDesktop ? (mobileDockTop ? ' mobile-top' : ' mobile-bottom') : ''}`}>
        <div className="coach-hud-top">
          <span className="coach-act-pill">{step.act}</span>
          <span className="coach-step-count">
            Step {String(stepIdx + 1).padStart(2, '0')} / {String(totalSteps).padStart(2, '0')}
          </span>
        </div>
        <div className="coach-progress-track">
          <div className="coach-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="coach-hud-actions">
          <button
            className="coach-hud-btn"
            disabled={stepIdx === 0}
            onClick={prevStep}
            title="Previous step"
          >
            Prev
          </button>
          <button className="coach-hud-btn" onClick={skipStep} title="Do this step for me">
            Skip
          </button>
          <button className="coach-hud-btn" onClick={() => startTour(0)} title="Restart tour">
            Restart
          </button>
          <button className="coach-hud-btn exit" onClick={exitTour} title="Exit tour">
            Exit
          </button>
        </div>
      </div>

      {/* Curved SVG Pointer Arrow + Highlight Ring + Circling Guide Cursor (Strictly pointer-events: none) */}
      <div className="coach-stage-overlay" aria-hidden="true">
        {isDesktop && arrowPath && (
          <svg className="coach-arrow-svg" width={stageW} height={stageH} viewBox={`0 0 ${stageW} ${stageH}`}>
            <defs>
              <marker id="coach-arrowhead" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                <path d="M 1 1.5 L 10.5 6 L 1 10.5 z" fill="#ff5200" />
              </marker>
            </defs>
            <path
              d={arrowPath}
              fill="none"
              stroke="rgba(255, 82, 0, 0.25)"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d={arrowPath}
              fill="none"
              stroke="#ff5200"
              strokeWidth="2.6"
              strokeDasharray="6 4"
              strokeLinecap="round"
              markerEnd="url(#coach-arrowhead)"
            />
          </svg>
        )}

        {target && (
          <>
            <div
              className="coach-target-ring"
              style={{
                left: target.left - 5,
                top: target.top - 5,
                width: target.width + 10,
                height: target.height + 10,
                borderRadius: Math.min(22, Math.max(10, Math.round(Math.min(target.width, target.height) * 0.25))),
              }}
            />

            <div ref={cursorElRef} className="coach-cursor">
              <svg width="26" height="30" viewBox="0 0 26 30" fill="none">
                <path
                  d="M3.5 2.5L22.5 13.8L13.5 15.6L9.8 25.5L3.5 2.5Z"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                <circle cx="4.5" cy="3.5" r="2.2" fill="#ff5200" />
              </svg>
            </div>
          </>
        )}
      </div>

      {/* Floating Contextual Instruction Card Rendered Directly Beside Settled Target (Zero sideways flyover) */}
      <AnimatePresence mode="wait">
        {(showOverlay || (!isDesktop && target)) && (
          <motion.div
            key={currentStepKey}
            className={`coach-callout ${isDesktop ? '' : `mobile${target && target.cy > stageH * 0.5 ? ' is-top' : ''}`}`}
            style={isDesktop ? { left: cardLeft, top: cardTop, width: cardW } : undefined}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="coach-callout-step">
              Step {stepIdx + 1} of {totalSteps}
            </div>
            <h2 className="coach-callout-title">{step.title}</h2>
            <p className="coach-callout-note">{step.note}</p>

            {step.infoOnly ? (
              <button className="coach-next-btn" onClick={() => advanceStep(stepIdx)}>
                Got it, next step
              </button>
            ) : (
              <div className="coach-tap-hint">
                <span className="coach-tap-dot" />
                Click the highlighted element on the phone
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
