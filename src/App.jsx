import { Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ScrollControls } from "@react-three/drei";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { PaperWorld } from "./components/PaperWorld";
import { PaperStory } from "./components/PaperStory";
import { Loader } from "./components/Loader";
import { ChapterNav } from "./components/ChapterNav";
import { Magnetic } from "./components/Magnetic";
import { scrollBridge } from "./lib/scrollBridge";
import { MAILTO, AUDIO_SRC } from "./config";
import { THEMES, DRESSES, GENDERS, THEME_LIST, GENDER_LIST, RIDE_LIST, GESTURE_LIST } from "./data/scenes";
import { useBridge } from "./lib/useBridge";


const INTERACTIVE = "a, button, input, textarea, select, [role='button'], .project-paper, .skill-tile, .paper-note, .paper-doodle";

// Three paper dots that follow the star with decreasing speed, leaving a soft trail.
const TRAIL = [
  { size: 12, stiffness: 190, opacity: 0.5 },
  { size: 8, stiffness: 110, opacity: 0.32 },
  { size: 5, stiffness: 60, opacity: 0.18 },
];

function TrailDot({ px, py, size, stiffness, opacity }) {
  const x = useSpring(px, { stiffness, damping: 22, mass: 0.6 });
  const y = useSpring(py, { stiffness, damping: 22, mass: 0.6 });
  return (
    <motion.span
      className="paper-cursor-trail"
      style={{ x, y, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, opacity }}
    />
  );
}

// Paper-star cursor. It tilts toward the direction of travel, stretches when it moves
// quickly, and leaves a ripple where the page is clicked.
function PaperCursor() {
  const [interactive, setInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [inside, setInside] = useState(false);
  const [ripples, setRipples] = useState([]);
  const px = useMotionValue(-100);
  const py = useMotionValue(-100);
  const x = useSpring(px, { stiffness: 320, damping: 30, mass: 0.4 });
  const y = useSpring(py, { stiffness: 320, damping: 30, mass: 0.4 });
  const heading = useMotionValue(0);
  const tilt = useSpring(heading, { stiffness: 140, damping: 18 });
  const stretch = useMotionValue(1);
  const squash = useSpring(stretch, { stiffness: 220, damping: 16 });
  const last = useRef({ x: -100, y: -100 });
  const rippleId = useRef(0);

  useEffect(() => {
    let settle;
    const move = (event) => {
      const dx = event.clientX - last.current.x;
      const dy = event.clientY - last.current.y;
      const speed = Math.hypot(dx, dy);
      if (speed > 1) {
        // Turn toward the direction of travel by the shorter way round.
        const target = (Math.atan2(dy, dx) * 180) / Math.PI;
        const current = heading.get();
        heading.set(current + ((((target - current) % 360) + 540) % 360) - 180);
        stretch.set(1 + Math.min(speed, 36) / 36 * 0.5);
        clearTimeout(settle);
        settle = setTimeout(() => stretch.set(1), 90);
      }
      last.current = { x: event.clientX, y: event.clientY };
      px.set(event.clientX);
      py.set(event.clientY);
      setInside(true);
      setInteractive(Boolean(event.target?.closest?.(INTERACTIVE)));
    };
    const down = (event) => {
      setPressed(true);
      const id = ++rippleId.current;
      setRipples((list) => [...list, { id, x: event.clientX, y: event.clientY }]);
    };
    const up = () => setPressed(false);
    const leave = (event) => {
      if (!event.relatedTarget) setInside(false);
    };
    const enter = () => setInside(true);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    document.addEventListener("mouseout", leave);
    document.addEventListener("mouseover", enter);
    return () => {
      clearTimeout(settle);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.removeEventListener("mouseout", leave);
      document.removeEventListener("mouseover", enter);
    };
  }, [px, py, heading, stretch]);

  const removeRipple = (id) => setRipples((list) => list.filter((r) => r.id !== id));

  return (
    <motion.div className="paper-cursor-layer" aria-hidden="true" animate={{ opacity: inside ? 1 : 0 }} transition={{ duration: 0.25 }}>
      {TRAIL.map((dot, i) => (
        <TrailDot key={i} px={px} py={py} {...dot} />
      ))}
      <motion.div
        className={`paper-cursor${interactive ? " is-interactive" : ""}${pressed ? " is-pressed" : ""}`}
        style={{ x, y, rotate: tilt, scaleX: squash }}
      >
        <span className="paper-cursor-orbit" />
        <span className="paper-cursor-star">✳</span>
        <span className="paper-cursor-core" />
      </motion.div>
      {ripples.map((r) => (
        <span
          key={r.id}
          className="paper-cursor-ripple"
          style={{ left: r.x, top: r.y }}
          onAnimationEnd={() => removeRipple(r.id)}
        />
      ))}
    </motion.div>
  );
}

function AmbientSound() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const playingRef = useRef(false);

  const fadeTo = (target, onComplete) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeTimerRef.current) window.clearInterval(fadeTimerRef.current);
    const step = 0.035;
    fadeTimerRef.current = window.setInterval(() => {
      const next = audio.volume + (target > audio.volume ? step : -step);
      const reached = target > audio.volume ? next >= target : next <= target;
      audio.volume = reached ? target : Math.max(0, Math.min(1, next));
      if (reached) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
        onComplete?.();
      }
    }, 45);
  };

  const startTrack = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.loop = true;
      audio.volume = 0;
      await audio.play();
      playingRef.current = true;
      setIsPlaying(true);
      fadeTo(0.28);
    } catch {
      // Autoplay with sound may be blocked; the visitor can use the sound control.
      playingRef.current = false;
      setIsPlaying(false);
    }
  };

  const stopTrack = () => {
    const audio = audioRef.current;
    playingRef.current = false;
    setIsPlaying(false);
    fadeTo(0, () => audio?.pause());
  };

  const toggle = () => {
    if (playingRef.current) stopTrack();
    else startTrack();
  };

  useEffect(() => {
    const audio = audioRef.current;
    // Attempt autoplay once only. Other page interactions never restart stopped audio.
    startTrack();
    return () => {
      if (fadeTimerRef.current) window.clearInterval(fadeTimerRef.current);
      audio?.pause();
    };
  }, []);

  return (
    <>
      <audio ref={audioRef} src={AUDIO_SRC} preload="auto" autoPlay loop playsInline />
      <button className={`paper-sound-toggle${isPlaying ? " is-on" : ""}`} type="button" onClick={toggle}
        aria-pressed={isPlaying} aria-label={isPlaying ? "Turn safari music off" : "Turn safari music on"}
        title={isPlaying ? "Turn safari music off" : "Turn safari music on"}>
        <span className="paper-sound-bars" aria-hidden="true"><i/><i/><i/><i/></span>
        <span>{isPlaying ? "SAFARI SOUND ON" : "SOUND OFF"}</span>
      </button>
    </>
  );
}

// Scene and dress picker, shown on top of the page.
// Eases the background, fog and fog distances toward the chosen scene.
function SceneTint({ theme }) {
  const { scene } = useThree();
  const goal = useMemo(
    () => ({ bg: new THREE.Color(theme.bg), fog: new THREE.Color(theme.fog), near: theme.fogNear, far: theme.fogFar }),
    []
  );
  useEffect(() => {
    goal.bg.set(theme.bg);
    goal.fog.set(theme.fog);
    goal.near = theme.fogNear;
    goal.far = theme.fogFar;
  }, [theme, goal]);
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 2.5);
    if (!scene.background) scene.background = goal.bg.clone();
    if (!scene.fog) scene.fog = new THREE.Fog(goal.fog.clone(), goal.near, goal.far);
    scene.background.lerp(goal.bg, k);
    scene.fog.color.lerp(goal.fog, k);
    scene.fog.near += (goal.near - scene.fog.near) * k;
    scene.fog.far += (goal.far - scene.fog.far) * k;
  });
  return null;
}

// Use a lighter WebGL configuration on touch-first devices. Mobile Safari has a
// tighter GPU memory budget than desktop browsers, especially with a full-screen scene.
const COARSE_POINTER = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
const CANVAS_DPR = COARSE_POINTER ? [1, 1.25] : [1, 1.6];

// Keep the WebGL canvas recoverable if iOS Safari temporarily loses its GPU context.
function keepContext({ gl, invalidate }) {
  const canvas = gl.domElement;
  const handleContextLost = (event) => {
    event.preventDefault();
  };
  const handleContextRestored = () => invalidate();

  canvas.addEventListener("webglcontextlost", handleContextLost, false);
  canvas.addEventListener("webglcontextrestored", handleContextRestored, false);
}

// Scene, body and dress picker: a small toggle that opens the choices.
function ScenePicker({ themeId, setThemeId, gender, setGender, outfitId, setOutfitId, ride, setRide, gesture, setGesture, halo, setHalo }) {
  const [open, setOpen] = useState(false);
  const dressList = Object.values(DRESSES[gender]);
  if (!open) {
    return (
      <div className="paper-picker">
        <button type="button" className="paper-picker-toggle" aria-expanded="false" onClick={() => setOpen(true)}>
          SCENE &amp; DRESS +
        </button>
      </div>
    );
  }
  return (
    <div className="paper-picker" role="group" aria-label="Scene, body and dress">
      <button type="button" className="paper-picker-toggle" aria-expanded="true" onClick={() => setOpen(false)}>
        SCENE &amp; DRESS −
      </button>
      <div className="paper-picker-panel">
        <div className="paper-picker-row">
          <span>SCENE</span>
          {THEME_LIST.map((t) => (
            <button key={t.id} type="button" className={themeId === t.id ? "is-on" : ""}
              aria-pressed={themeId === t.id} onClick={() => setThemeId(t.id)}>{t.label}</button>
          ))}
        </div>
        <div className="paper-picker-row">
          <span>BODY</span>
          {GENDER_LIST.map((g) => (
            <button key={g.id} type="button" className={gender === g.id ? "is-on" : ""}
              aria-pressed={gender === g.id} onClick={() => setGender(g.id)}>{g.label}</button>
          ))}
        </div>
        <div className="paper-picker-row">
          <span>RIDE</span>
          {RIDE_LIST.map((r) => (
            <button key={r.id} type="button" className={ride === r.id ? "is-on" : ""}
              aria-pressed={ride === r.id} onClick={() => setRide(r.id)}>{r.label}</button>
          ))}
        </div>
        <div className="paper-picker-row">
          <span>GESTURE</span>
          {GESTURE_LIST.map((g) => (
            <button key={g.id} type="button" className={gesture === g.id ? "is-on" : ""}
              aria-pressed={gesture === g.id} onClick={() => setGesture(g.id)}>{g.label}</button>
          ))}
        </div>
        <div className="paper-picker-row">
          <span>CIRCLE</span>
          <button type="button" className={halo ? "is-on" : ""} aria-pressed={halo} onClick={() => setHalo(!halo)}>
            {halo ? "ON" : "OFF"}
          </button>
        </div>
        <div className="paper-picker-row">
          <span>DRESS</span>
          {dressList.map((o) => (
            <button key={o.id} type="button" className={outfitId === o.id ? "is-on" : ""}
              aria-pressed={outfitId === o.id} onClick={() => setOutfitId(o.id)}>{o.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [themeId, setThemeId] = useState("jungle");
  const [gender, setGender] = useState("boy");
  const [ride, setRide] = useState("walk");
  const [gesture, setGesture] = useState("auto");
  const [halo, setHalo] = useState(false);
  const [outfitId, setOutfitId] = useState("newari");
  const theme = THEMES[themeId];
  const outfit = DRESSES[gender][outfitId] ?? DRESSES[gender].newari;
  const genderInfo = GENDERS[gender];
  const ready = useBridge(scrollBridge.getReady);
  const scrolled = useBridge(scrollBridge.getScrolled);
  return <main className="paper-app">
    <Loader/>
    <PaperCursor/>
    <ChapterNav/>
    <ScenePicker themeId={themeId} setThemeId={setThemeId} gender={gender} setGender={setGender} outfitId={outfitId} setOutfitId={setOutfitId} ride={ride} setRide={setRide} gesture={gesture} setGesture={setGesture} halo={halo} setHalo={setHalo}/>
    <motion.header
      className="paper-nav"
      initial={{ y: -28, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : { y: -28, opacity: 0 }}
      transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.a className="paper-logo" href="#home" whileHover={{ scale: 1.08, rotate: -3 }} whileTap={{ scale: 0.95 }}>
        MB<span>✳</span>
      </motion.a>
      <div className="paper-nav-meta"><span>INDEPENDENT DEVELOPER</span><i/><span>SCOTLAND · UK</span></div>
      <div className="paper-nav-actions"><AmbientSound/>
      <Magnetic>
        <motion.a
          className="paper-contact"
          href={MAILTO}
          whileHover={{ borderColor: "rgba(231,226,213,.8)" }}
          whileTap={{ scale: 0.96 }}
        >
          LET'S TALK <span>↗</span>
        </motion.a>
      </Magnetic>
      </div>
    </motion.header>
    <div className="paper-scene"><Canvas shadows={!COARSE_POINTER} dpr={CANVAS_DPR} camera={{position:[0,4.6,13],fov:38}} gl={{antialias:!COARSE_POINTER,alpha:false,powerPreference:COARSE_POINTER ? "low-power" : "high-performance"}} onCreated={keepContext}>
      <SceneTint theme={theme}/><ambientLight intensity={1.5}/><directionalLight castShadow position={[-5,9,7]} intensity={2.2} shadow-mapSize={[1024,1024]}/>
      <Suspense fallback={null}><ScrollControls pages={7} damping={0.18}><PaperWorld theme={theme} outfit={outfit} gender={genderInfo} ride={ride} halo={halo} gesture={gesture}/><PaperStory/></ScrollControls></Suspense>
    </Canvas></div>
    <motion.div className="paper-fixed-note" initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ delay: 0.9, duration: 0.8 }}>
      A LITTLE WORLD OF<br/>THINGS I'VE BUILT <span>↓</span>
    </motion.div>
    <motion.div className="paper-progress" initial={{ opacity: 0, x: -12 }} animate={ready && !scrolled ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }} transition={{ delay: scrolled ? 0 : 0.8, duration: 0.6 }}>
      <span>SCROLL TO EXPLORE</span><i/>
    </motion.div>
  </main>;
}
