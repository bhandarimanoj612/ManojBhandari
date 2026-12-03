import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { scrollBridge } from "../lib/scrollBridge";
import { useBridge } from "../lib/useBridge";

const MIN_TIME = 1500; // let the curtain be seen, even on a fast connection
const FAILSAFE = 9000; // never trap a visitor behind the loader
const FONT_TIMEOUT = 4000;

// Build stages shown under the name as the counter climbs.
const STAGES = [
  { at: 0, text: "CUTTING THE PAPER" },
  { at: 30, text: "FOLDING THE TRAIL" },
  { at: 60, text: "PLANTING THE FOREST" },
  { at: 85, text: "WAKING THE TRAVELLER" },
  { at: 100, text: "READY" },
];

// Paper leaves that drift up behind the loader (position and timing only).
const LEAVES = [
  { left: "8%", delay: "0s", duration: "11s" },
  { left: "22%", delay: "2.5s", duration: "13s" },
  { left: "41%", delay: "1s", duration: "12s" },
  { left: "63%", delay: "3.5s", duration: "14s" },
  { left: "79%", delay: "0.5s", duration: "10s" },
  { left: "92%", delay: "4s", duration: "15s" },
];

const word = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.045 } },
};
const letter = {
  hidden: { y: "110%", rotate: 6 },
  visible: { y: "0%", rotate: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

function Letters({ text, className }) {
  return (
    <motion.span className={`loader-word ${className}`} variants={word}>
      {Array.from(text).map((ch, i) => (
        <span className="loader-clip" key={i}>
          <motion.span variants={letter} className="loader-letter">{ch}</motion.span>
        </span>
      ))}
    </motion.span>
  );
}

export function Loader() {
  const reduce = useReducedMotion();
  const ready = useBridge(scrollBridge.getReady);
  const sceneReady = useBridge(scrollBridge.getSceneReady);
  const [minTimePassed, setMinTimePassed] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [forced, setForced] = useState(false);
  const [progress, setProgress] = useState(0);
  const counter = useRef({ n: 0 });
  const done = forced || (minTimePassed && fontsReady && sceneReady);

  // Timers and the font check. Everything is cleared on unmount.
  useEffect(() => {
    let cancelled = false;
    const timers = [
      setTimeout(() => setMinTimePassed(true), MIN_TIME),
      setTimeout(() => setForced(true), FAILSAFE),
    ];
    const fontTimeout = new Promise((resolve) => {
      timers.push(setTimeout(resolve, FONT_TIMEOUT));
    });
    Promise.race([document.fonts?.ready ?? Promise.resolve(), fontTimeout]).then(() => {
      if (!cancelled) setFontsReady(true);
    });
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  // Counter: eases toward 86% while loading and to 100% once everything is ready.
  // The value lives in a ref, so it keeps counting up when `done` changes instead of
  // restarting from zero.
  useEffect(() => {
    const value = counter.current;
    let frame;
    let finish;
    const tick = () => {
      const target = done ? 100 : 86;
      value.n += (target - value.n) * 0.07;
      if (done && target - value.n < 0.6) value.n = 100;
      const rounded = Math.floor(value.n);
      setProgress((p) => (p === rounded ? p : rounded));
      if (value.n >= 100) {
        finish = setTimeout(() => scrollBridge.setReady(true), 380);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(finish);
    };
  }, [done]);

  const stage = [...STAGES].reverse().find((s) => progress >= s.at) ?? STAGES[0];

  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          className="paper-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading portfolio"
          exit={{
            clipPath: "inset(0% 0% 100% 0%)",
            transition: { duration: reduce ? 0.01 : 0.95, ease: [0.76, 0, 0.24, 1] },
          }}
        >
          {!reduce && LEAVES.map((leaf, i) => (
            <span
              key={i}
              className="loader-leaf"
              aria-hidden="true"
              style={{ left: leaf.left, animationDelay: leaf.delay, animationDuration: leaf.duration }}
            />
          ))}

          <div className="paper-loader-inner">
            <motion.div
              className="loader-star"
              aria-hidden="true"
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ repeat: Infinity, duration: 7, ease: "linear" }}
            >
              ✳
            </motion.div>

            <motion.div className="loader-name" initial="hidden" animate="visible" variants={word}>
              <Letters text="Manoj" className="accent" />
              <span className="loader-space" />
              <Letters text="Bhandari" />
            </motion.div>

            <div className="loader-sub" aria-live="polite">{stage.text}</div>

            <div className="loader-track" aria-hidden="true">
              <span className="loader-fill" style={{ transform: `scaleX(${progress / 100})` }} />
              <span className="loader-walker" style={{ left: `${progress}%` }}>✳</span>
            </div>

            <div className="loader-count" aria-hidden="true">{String(progress).padStart(3, "0")}</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
