import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll } from "@react-three/drei";
import * as THREE from "three";
import { prefersReducedMotion } from "../lib/motion";
import { DRESSES, GENDERS, DRESS_GESTURE } from "../data/scenes";
import { Bike, Horse, Jeep } from "./Rides";

// Arm and head poses for each gesture. `null` means that arm keeps its normal pose.
const NO_POSE = { left: null, right: null, head: 0, bow: 0, fast: false };
function gesturePose(name, t, sw, m) {
  const k = Math.sin(t * 9);
  switch (name) {
    case "wave":
      return { left: { x: 0, z: 2.5 + k * 0.25 }, right: null, head: 0, bow: 0, fast: true };
    case "namaste":
      return { left: { x: -1.2, z: 0.5 }, right: { x: -1.2, z: -0.5 }, head: 0.2, bow: 0, fast: false };
    case "salute":
      return { left: null, right: { x: -2.0, z: 0.6 }, head: 0, bow: 0, fast: false };
    case "cheer":
      return { left: { x: -0.2, z: -0.1 }, right: { x: -2.6, z: 0.4 + Math.sin(t * 6) * 0.05 }, head: -0.1, bow: 0, fast: false };
    case "clap":
      return {
        left: { x: -1.1, z: 0.3 + Math.sin(t * 12) * 0.2 },
        right: { x: -1.1, z: -0.3 - Math.sin(t * 12) * 0.2 },
        head: 0, bow: 0, fast: true,
      };
    case "bow":
      return { left: { x: 0.3, z: -0.1 }, right: { x: 0.3, z: 0.1 }, head: 0.35, bow: 0.45, fast: false };
    default:
      return NO_POSE;
  }
}

// Height of the seat above the ground for each ride.
const RIDE_SEAT = { walk: 0, horse: 0.6, bike: 0.35, jeep: 0.35 };

// ---------------------------------------------------------------------------
// Paper shapes. Each outline is extruded into a thin sheet with a small bevel.
// ---------------------------------------------------------------------------
function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function ellipse(rx, ry) {
  const s = new THREE.Shape();
  s.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
  return s;
}

// Top half of a circle, used as a paper bowl-cut of hair.
function dome(r) {
  const s = new THREE.Shape();
  s.moveTo(-r, 0);
  s.absarc(0, 0, r, Math.PI, 0, true);
  s.lineTo(-r, 0);
  return s;
}

// Diamond motif for the Dhaka topi embroidery.
function diamond() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.03);
  s.lineTo(0.025, 0);
  s.lineTo(0, -0.03);
  s.lineTo(-0.025, 0);
  s.closePath();
  return s;
}

// Khukuri blade: broad near the bend, curving forward to the tip.
function khukuriBlade() {
  const s = new THREE.Shape();
  s.moveTo(-0.045, 0);
  s.lineTo(0.045, 0);
  s.quadraticCurveTo(0.08, 0.2, 0.04, 0.36);
  s.quadraticCurveTo(0.02, 0.45, -0.02, 0.52);
  s.quadraticCurveTo(-0.045, 0.3, -0.045, 0);
  return s;
}

const S = {
  diamond: diamond(),
  blade: khukuriBlade(),
  khukuriHandle: roundedRect(0.09, 0.2, 0.035),
  khukuriRing: roundedRect(0.11, 0.03, 0.02),
  torso: roundedRect(0.5, 0.62, 0.16),
  vest: roundedRect(0.44, 0.52, 0.08),
  panelTrim: roundedRect(0.36, 0.58, 0.12),
  panel: roundedRect(0.3, 0.52, 0.1),
  patuka: roundedRect(0.56, 0.14, 0.06),
  leg: roundedRect(0.2, 0.52, 0.09),
  foot: roundedRect(0.26, 0.13, 0.06),
  arm: roundedRect(0.17, 0.5, 0.08),
  cuff: roundedRect(0.19, 0.06, 0.03),
  hand: ellipse(0.075, 0.085),
  head: ellipse(0.3, 0.3),
  ear: ellipse(0.055, 0.07),
  hair: dome(0.31),
  cheek: ellipse(0.05, 0.032),
  eye: ellipse(0.028, 0.042),
  shine: ellipse(0.009, 0.009),
  nose: ellipse(0.022, 0.026),
  neck: roundedRect(0.13, 0.16, 0.05),
  halo: ellipse(0.9, 0.95),
  scarf: roundedRect(0.24, 0.08, 0.04),
  collar: roundedRect(0.26, 0.07, 0.03),
  piping: roundedRect(0.022, 0.5, 0.012),
  button: ellipse(0.018, 0.018),
  brow: roundedRect(0.09, 0.024, 0.012),
  backpack: roundedRect(0.38, 0.5, 0.1),
  skirt: roundedRect(0.5, 0.52, 0.1),
  longHair: roundedRect(0.6, 0.7, 0.2),
  beard: roundedRect(0.3, 0.16, 0.08),
};

const PAPER = {
  depth: 0.035,
  bevelEnabled: true,
  bevelSize: 0.012,
  bevelThickness: 0.012,
  bevelSegments: 2,
  curveSegments: 10,
};

// Each shape/thickness pair is extruded once and shared by every piece that uses it,
// so changing dress or scene does not rebuild geometry.
const geometryCache = new Map();
function paperGeometry(shape, depth) {
  let byDepth = geometryCache.get(shape);
  if (!byDepth) {
    byDepth = new Map();
    geometryCache.set(shape, byDepth);
  }
  let g = byDepth.get(depth);
  if (!g) {
    g = new THREE.ExtrudeGeometry(shape, { ...PAPER, depth });
    g.translate(0, 0, -depth / 2);
    byDepth.set(depth, g);
  }
  return g;
}

// One cut-paper piece. Its origin is the centre of the sheet.
function Paper({ shape, color, depth = PAPER.depth, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  const geometry = paperGeometry(shape, depth);

  return (
    <mesh geometry={geometry} position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={1} flatShading />
    </mesh>
  );
}

const SKIN = "#c98b63";
const SKIN_SHADOW = "#a96646";
const GOLD = "#b8914f";
const HAIR = "#161514";
const CHEEK = "#e0806c";
const MOUTH = "#6b3a2c";
const WOOD = "#5a3a24";
const STEEL = "#c9cfd3";
const RED = "#9c2f33";
const TOPI_BAND = ["#a8323a", "#c9a24c", "#ece4d2"];
const BASE_SCALE = 1.03;

export function PaperTraveller({ dragRef, outfit = DRESSES.boy.newari, gender = GENDERS.boy, ride = "walk", halo = false, gesture = "auto" }) {
  const o = outfit;
  const G = gender;
  const riding = ride !== "walk";
  // "auto" uses the gesture that suits the dress.
  const resolved = gesture === "auto" ? DRESS_GESTURE[o.id] ?? "wave" : gesture;
  const drive = useRef({ spin: 0, sw: 0, m: 0 });
  const outer = useRef();
  const root = useRef();
  const head = useRef();
  const eyes = useRef();
  const lLeg = useRef();
  const rLeg = useRef();
  const lArm = useRef();
  const rArm = useRef();

  const [frontView, setFrontView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [wave, setWave] = useState(false);
  const scroll = useScroll();
  const state = useRef({ last: 0, moving: 0, jumpY: 0, jumpV: 0, hoverY: 0 });

  useFrame(({ clock, pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = state.current;
    const elapsed = clock.elapsedTime;

    // Speed of travel along the path decides how much the walk cycle shows.
    // Standing still gives a gentle breathing idle instead.
    const t = scroll.offset;
    const speed = Math.abs(t - s.last) / Math.max(dt, 1e-4);
    s.last = t;
    s.moving = THREE.MathUtils.damp(s.moving, THREE.MathUtils.clamp(speed * 18, 0, 1), 7, dt);
    const m = s.moving;

    // Gait is tied to distance travelled, so feet never slide.
    const gait = t * Math.PI * 2 * 28;
    const sw = Math.sin(gait);
    const step = Math.abs(sw);
    const idle = prefersReducedMotion ? 0 : Math.sin(elapsed * 2.1) * 0.012 * (1 - m);
    // A gesture plays for about two seconds every seven, or until clicked off.
    const playing = wave || elapsed % 7 < 2.4;
    const pose = riding || !playing ? NO_POSE : gesturePose(resolved, elapsed, sw, m);

    // Simple hop: launch upward, gravity pulls back down.
    s.jumpV -= 14 * dt;
    const nextY = s.jumpY + s.jumpV * dt;
    if (nextY <= 0) {
      s.jumpY = 0;
      s.jumpV = 0;
    } else {
      s.jumpY = nextY;
    }
    s.hoverY = THREE.MathUtils.damp(s.hoverY, hovered ? 0.06 : 0, 8, dt);

    if (root.current) {
      const contact = step * m;
      root.current.position.y = step * 0.05 * m * (riding ? 0.3 : 1) + idle + s.jumpY + s.hoverY + s.seat;
      root.current.rotation.z = THREE.MathUtils.damp(root.current.rotation.z, sw * 0.05 * m, 10, dt);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, pose.bow, 6, dt);
      // Squash on footfall, stretch on takeoff.
      const stretch = THREE.MathUtils.clamp(s.jumpV * 0.02, -0.04, 0.06);
      const base = BASE_SCALE * G.size;
      root.current.scale.set(
        base * (1 + contact * 0.035),
        base * (1 - contact * 0.05 + stretch),
        base * (1 + contact * 0.035)
      );
    }

    drive.current.sw = sw;
    drive.current.m = m;
    drive.current.spin = gait * 0.5;

    // Seat height eases between walking and riding.
    s.seat = THREE.MathUtils.damp(s.seat ?? 0, riding ? RIDE_SEAT[ride] : 0, 6, dt);

    // Riding legs sit with the thighs forward; walking legs swing with the gait.
    if (lLeg.current) lLeg.current.rotation.x = riding ? THREE.MathUtils.damp(lLeg.current.rotation.x, -1.2, 8, dt) : sw * 0.6 * m;
    if (rLeg.current) rLeg.current.rotation.x = riding ? THREE.MathUtils.damp(rLeg.current.rotation.x, -1.2, 8, dt) : -sw * 0.6 * m;

    // Arms: a gesture when one is playing, otherwise the riding pose, the khukuri
    // hold, or the walking swing.
    if (lArm.current) {
      const tgt = riding ? { x: -0.9, z: -0.08 } : pose.left ?? { x: -sw * 0.5 * m, z: -0.08 };
      lArm.current.rotation.x = THREE.MathUtils.damp(lArm.current.rotation.x, tgt.x, 8, dt);
      lArm.current.rotation.z = THREE.MathUtils.damp(lArm.current.rotation.z, tgt.z, pose.fast ? 14 : 8, dt);
    }
    if (rArm.current) {
      // Hands reach forward for the handlebars, reins or wheel.
      const tgt = riding
        ? { x: -0.9, z: -0.1 }
        : pose.right ?? (o.khukuri ? { x: -0.75 + sw * 0.35 * m, z: 0.12 } : { x: sw * 0.5 * m, z: 0.08 });
      rArm.current.rotation.x = THREE.MathUtils.damp(rArm.current.rotation.x, tgt.x, 8, dt);
      rArm.current.rotation.z = THREE.MathUtils.damp(rArm.current.rotation.z, tgt.z, pose.fast ? 14 : 8, dt);
    }

    if (head.current) {
      // Head follows the pointer and bobs against the body's lean.
      head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, THREE.MathUtils.clamp(pointer.x, -1, 1) * 0.45, 5, dt);
      head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, -pointer.y * 0.15 + pose.head, 5, dt);
      head.current.rotation.z = -sw * 0.04 * m;
    }

    if (eyes.current) {
      // Blink every few seconds.
      const blink = elapsed % 3.4 < 0.12 ? 0.12 : 1;
      eyes.current.scale.y = THREE.MathUtils.damp(eyes.current.scale.y, blink, 40, dt);
    }

    if (outer.current) {
      outer.current.rotation.y = THREE.MathUtils.damp(outer.current.rotation.y, frontView ? Math.PI : 0, 5, dt);
      outer.current.scale.setScalar(THREE.MathUtils.damp(outer.current.scale.x, hovered ? 1.08 : 1, 8, dt));
    }
  });

  const interact = () => {
    if (dragRef?.current?.moved) return;
    setFrontView((v) => !v);
    setWave((v) => !v);
    state.current.jumpV = 3.2;
  };

  // Hair is hidden under helmets and aviator gear.
  const showHair = o.hat === "topi" || o.hat === "cap";

  return (
    <group
      ref={outer}
      onClick={(e) => {
        e.stopPropagation();
        interact();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Soft contact shadow stays on the ground while the body bobs. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[0.36, 24]} />
        <meshBasicMaterial color="#070c09" transparent opacity={0.35} depthWrite={false} />
      </mesh>

      {ride === "bike" && <Bike drive={drive} />}
      {ride === "horse" && <Horse drive={drive} />}
      {ride === "jeep" && <Jeep drive={drive} />}

      <group ref={root}>
        {/* Optional paper circle behind the figure. */}
        {halo && <Paper shape={S.halo} color="#7f6236" depth={0.02} position={[0, 0.85, -0.22]} />}



        {/* Backpack for the climber. */}
        {o.backpack && <Paper shape={S.backpack} color={o.backpack} position={[0, 0.82, -0.14]} />}

        {/* Legs: hinged at the hips so they swing when walking. */}
        <group ref={lLeg} position={[-0.13, 0.5, 0]}>
          {!o.skirt && <Paper shape={S.leg} color={o.legs} position={[0, -0.26, 0]} />}
          <Paper shape={S.foot} color={o.shoe} position={[0.02, -0.5, 0.05]} />
        </group>
        <group ref={rLeg} position={[0.13, 0.5, 0]}>
          {!o.skirt && <Paper shape={S.leg} color={o.legs} position={[0, -0.26, 0]} />}
          <Paper shape={S.foot} color={o.shoe} position={[0.02, -0.5, 0.05]} />
        </group>

        {o.skirt && <Paper shape={S.skirt} color={o.skirt} position={[0, 0.26, 0]} />}
        <group scale={[G.width, 1, 1]}>
        {/* Upper body: layered panels in the outfit's colours. */}
        <Paper shape={S.torso} color={o.top} position={[0, 0.8, 0]} />
        <Paper shape={S.panelTrim} color={o.trim} position={[-0.03, 0.8, 0.05]} />
        <Paper shape={S.panel} color={o.topShade} position={[-0.03, 0.8, 0.075]} />
        {o.vest && <Paper shape={S.vest} color={o.vest} position={[0, 0.8, 0.095]} />}
        <Paper shape={S.patuka} color={o.belt} position={[0, 0.5, 0.06]} />
        {o.scarf && <Paper shape={S.scarf} color={o.scarf} position={[0, 1.1, 0.1]} />}
        {o.pote && (
          <mesh position={[0, 1.05, 0.08]} rotation={[1.2, 0, 0]}>
            <torusGeometry args={[0.1, 0.018, 6, 18]} />
            <meshStandardMaterial color="#f2c94c" roughness={0.4} metalness={0.5} />
          </mesh>
        )}
        {/* Finishing details: gold piping down the daura, a stand collar and buttons. */}
        <Paper shape={S.piping} color={o.trim} depth={0.02} position={[-0.17, 0.8, 0.105]} />
        <Paper shape={S.piping} color={o.trim} depth={0.02} position={[0.11, 0.8, 0.105]} />
        <Paper shape={S.collar} color={o.trim} depth={0.03} position={[0, 1.1, 0.09]} />
        {o.buttons && [0.92, 0.8, 0.68].map((y) => (
          <Paper key={y} shape={S.button} color={GOLD} depth={0.02} position={[-0.02, y, 0.115]} />
        ))}

        {/* Arms: pivot at the shoulder. */}
        <group ref={lArm} position={[-0.33, 1.0, 0]}>
          <Paper shape={S.arm} color={o.sleeve} position={[0, -0.25, 0]} />
          <Paper shape={S.cuff} color={o.trim} position={[0, -0.47, 0.02]} />
          <Paper shape={S.hand} color={SKIN} position={[0, -0.58, 0.03]} />
        </group>
        <group ref={rArm} position={[0.33, 1.0, 0]}>
          <Paper shape={S.arm} color={o.sleeve} position={[0, -0.25, 0]} />
          <Paper shape={S.cuff} color={o.trim} position={[0, -0.47, 0.02]} />
          <Paper shape={S.hand} color={SKIN} position={[0, -0.58, 0.03]} />
          {o.khukuri && (
            // Khukuri gripped in the fist. The group tilts back against the arm,
            // so the blade stands upright in the world.
            <group position={[0, -0.58, 0.05]} rotation={[0.75, 0, 0]}>
              <Paper shape={S.khukuriHandle} color={WOOD} position={[0, -0.08, 0.02]} />
              <Paper shape={S.khukuriRing} color={GOLD} position={[0, 0.0, 0.03]} />
              <Paper shape={S.blade} color={STEEL} position={[0, 0.02, 0.01]} />
            </group>
          )}
        </group>

        </group>
        {/* Head: oversized for a cute papercraft look. */}
        <group ref={head} position={[0, 1.36, 0.02]}>
          <Paper shape={S.neck} color={SKIN_SHADOW} position={[0, -0.27, -0.02]} />
          {G.longHair && <Paper shape={S.longHair} color={G.longHair} depth={0.05} position={[0, -0.12, -0.1]} />}
          <Paper shape={S.ear} color={SKIN} position={[-0.29, 0, 0]} />
          <Paper shape={S.ear} color={SKIN} position={[0.29, 0, 0]} />
          <Paper shape={S.head} color={SKIN} depth={0.05} />
          {showHair && <Paper shape={S.hair} color={HAIR} position={[0, 0.03, 0]} depth={0.07} />}

          {G.beard && <Paper shape={S.beard} color={G.beard} depth={0.03} position={[0, -0.22, 0.03]} />}
          {/* Eyebrows give the face more expression. */}
          {[-0.1, 0.1].map((x) => (
            <Paper key={x} shape={S.brow} color={HAIR} depth={0.02} position={[x, 0.1, 0.06]} rotation={[0, 0, x < 0 ? 0.12 : -0.12]} />
          ))}

          <group ref={eyes} position={[0, -0.02, 0.05]}>
            {[-0.1, 0.1].map((x) => (
              <group key={x} position={[x, 0, 0]}>
                <Paper shape={S.eye} color="#1d211e" depth={0.02} />
                <Paper shape={S.shine} color="#f4efe2" depth={0.02} position={[0.01, 0.014, 0.02]} />
              </group>
            ))}
          </group>

          <Paper shape={S.cheek} color={CHEEK} depth={0.015} position={[-0.17, -0.1, 0.04]} />
          <Paper shape={S.cheek} color={CHEEK} depth={0.015} position={[0.17, -0.1, 0.04]} />
          <Paper shape={S.nose} color={SKIN_SHADOW} depth={0.02} position={[0, -0.07, 0.05]} />
          <mesh position={[0, -0.12, 0.05]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.07, 0.012, 6, 14, Math.PI]} />
            <meshStandardMaterial color={MOUTH} roughness={1} />
          </mesh>

          {/* Headwear, chosen by the outfit. */}
          {o.hat === "topi" && <Topi color={o.hatColor} />}
          {o.hat === "helmet" && <Helmet color={o.hatColor} />}
          {o.hat === "cap" && <SailorCap color={o.hatColor} band={o.trim} />}
          {o.hat === "aviator" && <Aviator color={o.hatColor} />}
        </group>
      </group>
    </group>
  );
}

// Newari Dhaka topi: a black cap ringed with red, gold and white diamonds.
function Topi({ color }) {
  return (
    <>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.12, 14]} />
        <meshStandardMaterial color={color} roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.225, 0.225, 0.03, 14]} />
        <meshStandardMaterial color={RED} roughness={1} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <Paper
            key={i}
            shape={S.diamond}
            color={TOPI_BAND[i % 3]}
            depth={0.02}
            position={[Math.sin(a) * 0.212, 0.3, Math.cos(a) * 0.212]}
            rotation={[0, a, 0]}
          />
        );
      })}
    </>
  );
}

// Climber's helmet with a small headlamp on the front.
function Helmet({ color }) {
  return (
    <>
      <mesh position={[0, 0.04, 0]} castShadow>
        <sphereGeometry args={[0.32, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.2, 0.3]}>
        <sphereGeometry args={[0.05, 8, 6]} />
        <meshStandardMaterial color="#fff6c2" emissive="#ffe27a" emissiveIntensity={0.8} />
      </mesh>
    </>
  );
}

// Sailor's cap: navy crown, a gold-trimmed band and a flat brim.
function SailorCap({ color, band }) {
  return (
    <>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.21, 0.12, 14]} />
        <meshStandardMaterial color={color} roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.212, 0.212, 0.03, 14]} />
        <meshStandardMaterial color={band} roughness={1} />
      </mesh>
      <mesh position={[0, 0.24, 0.08]} rotation={[0.15, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.02, 14]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
    </>
  );
}

// Pilot's leather cap with aviator goggles.
function Aviator({ color }) {
  return (
    <>
      <mesh position={[0, 0.04, 0]} castShadow>
        <sphereGeometry args={[0.32, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={1} flatShading />
      </mesh>
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, 0.08, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.03, 12]} />
          <meshStandardMaterial color="#8fd3e8" roughness={0.3} metalness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 0.08, 0.27]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.22, 6]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
    </>
  );
}
