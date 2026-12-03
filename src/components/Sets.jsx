import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { seededRandom } from "../lib/motion";

// A point beside the path, `offset` units to one side, at height y.
function beside(path, u, offset, y = 0) {
  const uu = Math.min(0.97, Math.max(0.02, u));
  const p = path.getPointAt(uu);
  const t = path.getTangentAt(uu);
  const side = new THREE.Vector3(t.z, 0, -t.x).normalize();
  return [p.x + side.x * offset, y, p.z + side.z * offset];
}

// ------------------------------------------------------------ shared helpers

// Material whose colour eases to a new value instead of snapping.
export function SmoothMaterial({ color, ...props }) {
  const ref = useRef();
  const goal = useMemo(() => new THREE.Color(color), []);
  const initial = useRef(color);
  useEffect(() => {
    goal.set(color);
  }, [color, goal]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.color.lerp(goal, 1 - Math.exp(-dt * 3));
  });
  return <meshStandardMaterial ref={ref} color={initial.current} {...props} />;
}

// Scenery grows in from nothing when its scene is chosen.
export function Grow({ children }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (ref.current) ref.current.scale.setScalar(THREE.MathUtils.damp(ref.current.scale.x, 1, 3.5, dt));
  });
  return <group ref={ref} scale={0.001}>{children}</group>;
}

// Many small particles drifting through a box: snow, dust, leaves.
function Particles({ count, area = [24, 12, 24], center = [0, 6, -8], speed = 0.6, rise = false, color = "#ffffff", size = 0.05, seed = 3 }) {
  const ref = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const items = useMemo(() => {
    const r = seededRandom(seed);
    return Array.from({ length: count }, () => ({
      x: (r() - 0.5) * area[0],
      y: r() * area[1],
      z: (r() - 0.5) * area[2],
      s: 0.5 + r() * 0.8,
      sway: 0.3 + r() * 0.7,
      ph: r() * 6.28,
    }));
  }, [count, seed]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    items.forEach((d, i) => {
      const travel = (rise ? t * speed * d.s : -t * speed * d.s);
      const y = (((d.y + travel) % area[1]) + area[1]) % area[1];
      dummy.position.set(center[0] + d.x + Math.sin(t * d.sway + d.ph) * 0.7, center[1] + y - area[1] / 2, center[2] + d.z);
      dummy.scale.setScalar(size * d.s);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[null, null, count]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color={color} />
    </instancedMesh>
  );
}

// Soft mist band that drifts sideways.
function Mist({ position, scale = [10, 1.2, 3], speed = 0.05, opacity = 0.22 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.x = position[0] + Math.sin(clock.elapsedTime * speed + position[2]) * 2.5;
  });
  return (
    <mesh ref={ref} position={position} scale={scale}>
      <sphereGeometry args={[1, 12, 8]} />
      <meshBasicMaterial color="#e9f2f7" transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

// A flying bird or gull that circles a centre point and flaps its wings.
function Bird({ center, radius, speed, phase, height, color = "#2b2b2b", scale = 1, span = 0.28 }) {
  const ref = useRef();
  const left = useRef();
  const right = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + phase;
    const x = center[0] + Math.cos(t) * radius;
    const z = center[2] + Math.sin(t) * radius;
    ref.current.position.set(x, height + Math.sin(t * 2) * 0.25, z);
    // Face the direction of travel around the circle.
    ref.current.rotation.y = Math.atan2(-Math.cos(t), -Math.sin(t));
    const flap = Math.sin(clock.elapsedTime * 9 + phase * 4) * 0.7;
    left.current.rotation.z = flap;
    right.current.rotation.z = -flap;
  });
  return (
    <group ref={ref} scale={scale}>
      <mesh>
        <boxGeometry args={[0.3, 0.04, 0.12]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <group ref={left}>
        <mesh position={[-span / 2, 0, 0]}>
          <boxGeometry args={[span, 0.02, 0.2]} />
          <meshStandardMaterial color={color} flatShading />
        </mesh>
      </group>
      <group ref={right}>
        <mesh position={[span / 2, 0, 0]}>
          <boxGeometry args={[span, 0.02, 0.2]} />
          <meshStandardMaterial color={color} flatShading />
        </mesh>
      </group>
    </group>
  );
}

// ----------------------------------------------------------------- MOUNTAIN

// Pine that sways gently in the wind.
function Pine({ position, s }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.9 + position[0]) * 0.02;
  });
  return (
    <group ref={ref} position={position} scale={s}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.4, 5]} />
        <meshStandardMaterial color="#5a4330" roughness={1} />
      </mesh>
      {[0.9, 1.5, 2.05].map((y, j) => (
        <mesh key={j} position={[0, y, 0]} castShadow>
          <coneGeometry args={[0.55 - j * 0.14, 0.9, 6]} />
          <meshStandardMaterial color="#2f4f44" roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  );
}

// One prayer flag that flutters: its free edge waves more than the pole side.
function Flag({ color, x }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.34, 0.26, 6, 2);
    g.userData.base = g.attributes.position.array.slice();
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }) => {
    const pos = geo.attributes.position;
    const base = geo.userData.base;
    const t = clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const px = base[i * 3];
      const w = (px + 0.17) / 0.34;
      pos.setZ(i, Math.sin(px * 9 + t * 6 + x * 3) * 0.05 * w);
    }
    pos.needsUpdate = true;
  });
  return (
    <mesh geometry={geo} position={[x, 0, 0]}>
      <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={1} />
    </mesh>
  );
}

function PrayerFlags({ position }) {
  const colors = ["#c2452d", "#f2c94c", "#2f6fa3", "#f4f1ea", "#3c8a4f"];
  return (
    <group position={position}>
      {[-1.1, 1.1].map((x) => (
        <mesh key={x} position={[x, 0.8, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 1.6, 5]} />
          <meshStandardMaterial color="#5a4330" roughness={1} />
        </mesh>
      ))}
      {colors.map((c, i) => (
        <group key={i} position={[-0.9 + i * 0.45, 1.45, 0]}>
          <Flag color={c} x={0} />
        </group>
      ))}
    </group>
  );
}

export function MountainSet({ path }) {
  const peaks = [
    [-7, -0.6, -8, 2.2, 4.6],
    [6, -0.7, -12, 2.6, 5.4],
    [-6, -0.8, -18, 3.0, 6.2],
    [7, -0.9, -22, 3.2, 6.8],
  ];
  const back = [
    [-14, -1, -30, 4, 8],
    [12, -1, -34, 4.5, 9],
  ];
  const rocks = Array.from({ length: 22 }, (_, i) => ({
    pos: beside(path, 0.04 + i * 0.04, (i % 2 ? 1 : -1) * (2.1 + (i % 3) * 0.2)),
    s: 0.5 + (i % 4) * 0.12,
  }));
  const pines = Array.from({ length: 14 }, (_, i) => ({
    pos: beside(path, 0.03 + i * 0.07, (i % 2 ? 1 : -1) * (3.6 + (i % 3) * 0.6)),
    s: 0.8 + (i % 3) * 0.2,
  }));
  const flags = beside(path, 0.2, -2.4);

  return (
    <group>
      {back.map(([x, y, z, r, h], i) => (
        <mesh key={`b${i}`} position={[x, y + h / 2, z]}>
          <coneGeometry args={[r, h, 7]} />
          <meshStandardMaterial color="#3d5a4b" roughness={1} flatShading />
        </mesh>
      ))}
      {peaks.map(([x, y, z, r, h], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh position={[0, h / 2, 0]} castShadow>
            <coneGeometry args={[r, h, 6]} />
            <meshStandardMaterial color="#4f6b5a" roughness={1} flatShading />
          </mesh>
          <mesh position={[0, h * 0.82, 0]}>
            <coneGeometry args={[r * 0.42, h * 0.36, 6]} />
            <meshStandardMaterial color="#f4f6f7" roughness={1} flatShading />
          </mesh>
        </group>
      ))}
      <Mist position={[-4, 1.2, -10]} scale={[12, 1.1, 3]} speed={0.04} />
      <Mist position={[5, 2.6, -18]} scale={[14, 1.3, 3]} speed={0.06} opacity={0.18} />
      <Mist position={[-2, 4.2, -26]} scale={[16, 1.4, 3]} speed={0.03} opacity={0.14} />
      {rocks.map((r, i) => (
        <mesh key={`r${i}`} position={r.pos} rotation={[0.2, i * 0.7, 0.1]} scale={r.s} castShadow>
          <dodecahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial color={i % 2 ? "#6b7d6f" : "#55685b"} roughness={1} flatShading />
        </mesh>
      ))}
      {pines.map((p, i) => (
        <Pine key={`p${i}`} position={p.pos} s={p.s} />
      ))}
      <PrayerFlags position={flags} />
      <Bird center={[0, 0, -14]} radius={7} speed={0.25} phase={0} height={5} span={0.5} scale={1.1} />
      <Bird center={[0, 0, -14]} radius={6} speed={0.3} phase={2} height={4.2} />
      <Bird center={[0, 0, -14]} radius={5} speed={0.35} phase={4} height={3.5} />
      <Particles count={160} area={[28, 12, 28]} center={[0, 6, -8]} speed={0.6} color="#ffffff" size={0.05} seed={11} />
    </group>
  );
}

// --------------------------------------------------------------------- SEA

// Layered waves: the surface is displaced by two travelling sine patterns.
function Water() {
  const geo = useMemo(() => new THREE.PlaneGeometry(200, 200, 44, 44), []);
  const frame = useRef(0);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }) => {
    const pos = geo.attributes.position;
    const t = clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const wave = Math.sin(x * 0.35 + t * 0.9) * 0.12 + Math.cos(y * 0.3 + t * 0.7) * 0.09;
      const ripple = Math.sin(x * 1.1 - t * 1.8 + y * 0.6) * 0.03;
      pos.setZ(i, wave + ripple);
    }
    pos.needsUpdate = true;
    // Normals only feed the lighting, so they are refreshed every third frame.
    if (++frame.current % 3 === 0) geo.computeVertexNormals();
  });
  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.32, -8]} receiveShadow>
      <meshStandardMaterial color="#1d6657" roughness={0.4} metalness={0.05} flatShading />
    </mesh>
  );
}

// Foam ring that pulses around a rock.
function Foam({ position, s }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.scale.setScalar(s * (1 + Math.sin(clock.elapsedTime * 1.5 + position[0]) * 0.08));
  });
  return (
    <mesh ref={ref} position={[position[0], -0.22, position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.8, 1.05, 16]} />
      <meshBasicMaterial color="#e8fbff" transparent opacity={0.55} depthWrite={false} />
    </mesh>
  );
}

// A small boat whose sail billows in the wind.
function Boat({ position, rotation = [0, 0, 0], hull = "#b3432f", sail = "#f4f1ea" }) {
  const ref = useRef();
  const sailRef = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(t * 1.2 + position[0]) * 0.06;
      ref.current.rotation.z = Math.sin(t * 0.9 + position[2]) * 0.03;
    }
    if (sailRef.current) sailRef.current.scale.x = 1 + Math.sin(t * 2 + position[0]) * 0.06;
  });
  return (
    <group ref={ref} position={position} rotation={rotation}>
      <mesh position={[0, -0.05, 0]} castShadow>
        <boxGeometry args={[1.5, 0.3, 0.6]} />
        <meshStandardMaterial color={hull} roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.4, 5]} />
        <meshStandardMaterial color="#5a4330" roughness={1} />
      </mesh>
      <mesh ref={sailRef} position={[0.25, 0.7, 0]} rotation={[0, 0, -0.1]}>
        <coneGeometry args={[0.5, 1.2, 3]} />
        <meshStandardMaterial color={sail} roughness={1} flatShading side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// A fish that leaps out of the water on a loop.
function Fish({ position, phase, color = "#e0844a" }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const c = (clock.elapsedTime * 0.35 + phase) % 1;
    const jumping = c < 0.3;
    const u = c / 0.3;
    if (ref.current) {
      ref.current.position.y = position[1] + (jumping ? Math.sin(u * Math.PI) * 0.9 : -2);
      ref.current.rotation.z = jumping ? Math.cos(u * Math.PI) * 0.9 : 0;
    }
  });
  return (
    <group ref={ref} position={position}>
      <mesh scale={[0.35, 0.16, 0.14]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[-0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.12, 0.25, 4]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
    </group>
  );
}

export function SeaSet({ path }) {
  const rocks = [0.1, 0.3, 0.55, 0.8].map((u, i) => ({
    pos: beside(path, u, (i % 2 ? 1 : -1) * 2.6, -0.1),
    s: 0.8 + i * 0.2,
  }));
  return (
    <group>
      <Water />
      {rocks.map((r, i) => (
        <group key={i}>
          <mesh position={r.pos} rotation={[0, i, 0]} scale={r.s} castShadow>
            <dodecahedronGeometry args={[0.7, 0]} />
            <meshStandardMaterial color="#7d8576" roughness={1} flatShading />
          </mesh>
          <Foam position={r.pos} s={r.s * 1.6} />
        </group>
      ))}
      <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.25}>
        <Boat position={[-4.2, 0.1, -6]} rotation={[0, 0.4, 0]} />
      </Float>
      <Boat position={[6, 0.05, -14]} rotation={[0, -0.3, 0]} hull="#2f6fa3" sail="#f2c94c" />
      <Bird center={[0, 0, -12]} radius={8} speed={0.22} phase={0} height={4.5} color="#f4f7ef" span={0.34} />
      <Bird center={[0, 0, -12]} radius={6} speed={0.3} phase={2.5} height={3.6} color="#f4f7ef" span={0.3} />
      <Fish position={[-2.5, -0.25, -4]} phase={0} />
      <Fish position={[3, -0.25, -9]} phase={0.5} color="#f2c94c" />
      <Fish position={[-1, -0.25, -12]} phase={0.25} color="#2f6fa3" />
      <Sparkles count={120} scale={[16, 2, 24]} position={[0, 0.5, -8]} size={3} speed={0.4} opacity={0.9} color="#e8fbff" />
    </group>
  );
}

// --------------------------------------------------------------------- SKY

function Cloud({ position, scale = 1, speed = 0.1 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.x = position[0] + Math.sin(clock.elapsedTime * speed + position[2]) * 1.2;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      {[[0, 0, 0], [-0.45, -0.05, 0], [0.45, -0.03, 0], [0.12, 0.25, 0]].map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.4, 8, 6]} />
          <meshStandardMaterial color="#f4f1ea" roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  );
}

// A paper island with grass, a little tree and a rocky underside.
function Island({ position, scale = 1, phase = 0 }) {
  return (
    <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.35}>
      <group position={position} scale={scale}>
        <mesh castShadow>
          <cylinderGeometry args={[1.8, 1.8, 0.35, 9]} />
          <meshStandardMaterial color="#6fae5a" roughness={1} flatShading />
        </mesh>
        <mesh position={[0, -1.1, 0]} rotation={[Math.PI, 0, 0]} castShadow>
          <coneGeometry args={[1.5, 2.0, 7]} />
          <meshStandardMaterial color="#7a5a3a" roughness={1} flatShading />
        </mesh>
        <mesh position={[0.4, 0.5, 0]} castShadow>
          <coneGeometry args={[0.35, 0.9, 5]} />
          <meshStandardMaterial color="#2f5b3e" roughness={1} flatShading />
        </mesh>
        <Cloud position={[0, -0.9 - phase * 0, 0.6]} scale={0.4} speed={0.08} />
      </group>
    </Float>
  );
}

// Glowing sun that breathes slowly.
function Sun({ position }) {
  const glow = useRef();
  useFrame(({ clock }) => {
    if (glow.current) glow.current.scale.setScalar(1.25 + Math.sin(clock.elapsedTime * 1.4) * 0.06);
  });
  return (
    <group position={position}>
      <mesh ref={glow} position={[0, 0, -0.1]}>
        <circleGeometry args={[2.8, 24]} />
        <meshBasicMaterial color="#ffe9b5" transparent opacity={0.25} depthWrite={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[2.2, 24]} />
        <meshBasicMaterial color="#ffd98a" />
      </mesh>
    </group>
  );
}

// Hot-air balloon that rises, sinks and drifts sideways.
function Balloon({ center, phase }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.2 + phase;
    ref.current.position.set(center[0] + Math.sin(t) * 2.5, center[1] + Math.sin(t * 2) * 0.35, center[2]);
    ref.current.rotation.z = Math.sin(t) * 0.05;
  });
  const colours = ["#e26a4a", "#f4f1ea", "#e26a4a", "#f2c94c", "#e26a4a", "#f4f1ea"];
  return (
    <group ref={ref}>
      {colours.map((c, k) => (
        <mesh key={k} position={[0, 1.2, 0]}>
          <sphereGeometry args={[0.9, 12, 10, (k * Math.PI) / 3, Math.PI / 3, 0, Math.PI]} />
          <meshStandardMaterial color={c} roughness={1} flatShading side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0, -0.45, 0]}>
        <boxGeometry args={[0.5, 0.4, 0.5]} />
        <meshStandardMaterial color="#5b4a3a" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

// Paper kite on a long tail that flutters as it flies.
function Kite({ center, phase, color }) {
  const ref = useRef();
  const tail = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.3 + phase;
    if (ref.current) {
      ref.current.position.set(center[0] + Math.sin(t) * 2, center[1] + Math.sin(t * 1.7) * 0.6, center[2] + Math.cos(t) * 0.8);
      ref.current.rotation.z = Math.sin(t * 2) * 0.25;
    }
    if (tail.current) tail.current.rotation.z = Math.sin(t * 3) * 0.3;
  });
  return (
    <group ref={ref}>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[0.7, 0.7]} />
        <meshStandardMaterial color={color} roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <group ref={tail} position={[0, -0.4, 0]}>
        <mesh position={[0, -0.7, 0]}>
          <boxGeometry args={[0.04, 1.4, 0.02]} />
          <meshStandardMaterial color="#f4f1ea" roughness={1} />
        </mesh>
      </group>
    </group>
  );
}

export function SkySet({ path }) {
  return (
    <group>
      <Sun position={[7, 7, -32]} />
      <Island position={[-5, -1.5, -4]} scale={1.1} />
      <Island position={[5.5, -3, -11]} scale={0.9} phase={1} />
      <Island position={[-5.5, -4.5, -18]} scale={1.3} phase={2} />
      <Island position={[4, -2, -24]} scale={1.2} phase={3} />
      <Cloud position={[-4, 4, -3]} scale={1.1} />
      <Cloud position={[4.5, 5, -9]} scale={0.8} speed={0.07} />
      <Cloud position={[-3.5, 4.5, -16]} scale={1.2} speed={0.12} />
      <Cloud position={[6, 3.2, -21]} scale={1.5} speed={0.05} />
      <Balloon center={[-8, 3, -14]} phase={0} />
      <Balloon center={[9, 5, -26]} phase={2} />
      <Kite center={[-2, 3, -6]} phase={0} color="#e26a4a" />
      <Kite center={[3, 4, -12]} phase={1.5} color="#2f6fa3" />
      <Bird center={[0, 0, -10]} radius={9} speed={0.2} phase={0} height={5.5} color="#fff8e8" span={0.36} />
      <Bird center={[0, 0, -10]} radius={7} speed={0.26} phase={3} height={4.5} color="#fff8e8" span={0.3} />
      <Particles count={50} area={[22, 12, 26]} center={[0, 5, -8]} speed={0.35} color="#fff4d0" size={0.045} seed={7} />
    </group>
  );
}
