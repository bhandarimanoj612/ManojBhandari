import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

// A wheel whose spokes turn with the drive, so rolling reads clearly.
function Wheel({ position, radius = 0.3, drive, tire = "#262626", rim = "#c9b58a" }) {
  const spin = useRef();
  useFrame(() => {
    if (spin.current) spin.current.rotation.z = drive.current.spin;
  });
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      <mesh>
        <torusGeometry args={[radius, radius * 0.16, 6, 18]} />
        <meshStandardMaterial color={tire} roughness={1} flatShading />
      </mesh>
      <group ref={spin}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
            <boxGeometry args={[radius * 1.8, 0.04, 0.04]} />
            <meshStandardMaterial color={rim} roughness={1} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// Bicycle: frame, saddle and handlebars with two spinning wheels.
export function Bike({ drive }) {
  return (
    <group>
      <Wheel position={[0, 0.3, 0.55]} drive={drive} />
      <Wheel position={[0, 0.3, -0.55]} drive={drive} />
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.05, 0.05, 1.1]} />
        <meshStandardMaterial color="#c2452d" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.55, -0.2]}>
        <boxGeometry args={[0.05, 0.4, 0.05]} />
        <meshStandardMaterial color="#5a4330" roughness={1} />
      </mesh>
      <mesh position={[0, 0.72, -0.25]}>
        <boxGeometry args={[0.18, 0.05, 0.3]} />
        <meshStandardMaterial color="#1f2321" roughness={1} />
      </mesh>
      <mesh position={[0, 0.6, 0.45]}>
        <boxGeometry args={[0.05, 0.5, 0.05]} />
        <meshStandardMaterial color="#5a4330" roughness={1} />
      </mesh>
      <mesh position={[0, 0.86, 0.45]}>
        <boxGeometry args={[0.5, 0.05, 0.05]} />
        <meshStandardMaterial color="#1f2321" roughness={1} />
      </mesh>
    </group>
  );
}

// Horse: a body on four legs that gallop in diagonal pairs, with a saddle and head.
export function Horse({ drive }) {
  const legs = useRef([]);
  const hooves = [
    [-0.2, 0.5, 0.42, 1],
    [0.2, 0.5, 0.42, -1],
    [-0.2, 0.5, -0.42, -1],
    [0.2, 0.5, -0.42, 1],
  ];
  useFrame(() => {
    const sw = drive.current.sw * drive.current.m;
    legs.current.forEach((g, i) => {
      if (g) g.rotation.x = sw * 0.5 * hooves[i][3];
    });
  });
  return (
    <group>
      <mesh position={[0, 0.8, 0]} castShadow>
        <boxGeometry args={[0.6, 0.5, 1.3]} />
        <meshStandardMaterial color="#8a5a33" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.02, 0.7]} rotation={[-0.5, 0, 0]}>
        <boxGeometry args={[0.22, 0.5, 0.26]} />
        <meshStandardMaterial color="#8a5a33" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.22, 0.98]}>
        <boxGeometry args={[0.22, 0.26, 0.42]} />
        <meshStandardMaterial color="#7a4a2a" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.06, 0.73]}>
        <boxGeometry args={[0.1, 0.22, 0.3]} />
        <meshStandardMaterial color="#2a1f16" roughness={1} />
      </mesh>
      <mesh position={[0, 1.04, 0]}>
        <boxGeometry args={[0.5, 0.08, 0.7]} />
        <meshStandardMaterial color="#3a2a22" roughness={1} />
      </mesh>
      <mesh position={[0, 0.9, -0.74]} rotation={[0.6, 0, 0]}>
        <coneGeometry args={[0.12, 0.4, 5]} />
        <meshStandardMaterial color="#2a1f16" roughness={1} />
      </mesh>
      {hooves.map(([x, y, z], i) => (
        <group key={i} ref={(el) => (legs.current[i] = el)} position={[x, y, z]}>
          <mesh position={[0, -0.25, 0]}>
            <boxGeometry args={[0.12, 0.5, 0.12]} />
            <meshStandardMaterial color="#6b4326" roughness={1} />
          </mesh>
          <mesh position={[0, -0.53, 0]}>
            <boxGeometry args={[0.14, 0.06, 0.16]} />
            <meshStandardMaterial color="#1f1a16" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Open jeep: olive body, roll bar, bumper and four spinning wheels.
export function Jeep({ drive }) {
  return (
    <group>
      {[[-0.62, 0.3, 0.55], [0.62, 0.3, 0.55], [-0.62, 0.3, -0.55], [0.62, 0.3, -0.55]].map((p, i) => (
        <Wheel key={i} position={p} radius={0.3} drive={drive} />
      ))}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[1.2, 0.3, 1.6]} />
        <meshStandardMaterial color="#4f6b3a" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.6, 0.6]}>
        <boxGeometry args={[1.2, 0.2, 0.5]} />
        <meshStandardMaterial color="#5c7a44" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.62, -0.15]}>
        <boxGeometry args={[0.5, 0.14, 0.5]} />
        <meshStandardMaterial color="#3b2a22" roughness={1} />
      </mesh>
      <mesh position={[0, 0.9, -0.42]}>
        <boxGeometry args={[1.1, 0.06, 0.06]} />
        <meshStandardMaterial color="#2a2421" roughness={1} />
      </mesh>
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.7, -0.42]}>
          <boxGeometry args={[0.05, 0.4, 0.05]} />
          <meshStandardMaterial color="#2a2421" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 0.3, 0.86]}>
        <boxGeometry args={[1.3, 0.08, 0.08]} />
        <meshStandardMaterial color="#2a2421" roughness={1} />
      </mesh>
    </group>
  );
}
