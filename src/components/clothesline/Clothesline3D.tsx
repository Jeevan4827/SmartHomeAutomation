import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ClotheslineStatus } from '../../types/sensorData';

interface Clothesline3DProps {
  status: ClotheslineStatus;
  servoAngle: number;
}

const CLOTHES_ITEMS = [
  { offset: -0.75, color: '#38bdf8', width: 0.34, height: 0.42 },
  { offset: -0.25, color: '#f472b6', width: 0.32, height: 0.38 },
  { offset: 0.25, color: '#a78bfa', width: 0.36, height: 0.44 },
  { offset: 0.75, color: '#34d399', width: 0.3, height: 0.36 },
];

export function Clothesline3D({ status, servoAngle }: Clothesline3DProps) {
  const carriageRef = useRef<THREE.Group>(null);
  const servoArmRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(status === 'EXTENDED' ? 1 : 0);

  useFrame((state, delta) => {
    const target = status === 'EXTENDED' ? 1 : 0;
    progressRef.current = THREE.MathUtils.lerp(
      progressRef.current,
      target,
      Math.min(1, delta * 3.5)
    );

    // Move clothesline carriage between retracted (inside right roof at x=2.15) and extended (garden at x=4.45)
    if (carriageRef.current) {
      const xPos = THREE.MathUtils.lerp(2.15, 4.45, progressRef.current);
      carriageRef.current.position.x = xPos;
    }

    // Rotate servo arm indicator smoothly
    if (servoArmRef.current) {
      const targetRad = THREE.MathUtils.degToRad(servoAngle);
      servoArmRef.current.rotation.z = THREE.MathUtils.lerp(
        servoArmRef.current.rotation.z,
        targetRad,
        Math.min(1, delta * 6)
      );
    }

    // Gentle breeze sway on clothes when extended
    if (carriageRef.current) {
      const sway = Math.sin(state.clock.elapsedTime * 2.2) * 0.04 * progressRef.current;
      carriageRef.current.rotation.z = sway;
    }
  });

  return (
    <group position={[0, 0, 0.2]}>
      {/* House-side motor & pulley posts (under right roof) */}
      {[-1.05, 1.05].map((zPos, i) => (
        <mesh key={`house-post-${i}`} position={[1.55, 0.95, zPos]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 1.9, 0.14]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}

      {/* Servo motor housing (GPIO 13) */}
      <group position={[1.55, 1.65, 1.17]}>
        <mesh castShadow>
          <boxGeometry args={[0.22, 0.22, 0.14]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh ref={servoArmRef} position={[0, 0, 0.09]} castShadow>
          <boxGeometry args={[0.05, 0.22, 0.03]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* Outer garden anchor posts */}
      {[-1.05, 1.05].map((zPos, i) => (
        <mesh key={`garden-post-${i}`} position={[4.85, 0.95, zPos]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 1.9, 0.14]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}

      {/* Dual guide rails / fixed upper wires */}
      {[-1.05, 1.05].map((zPos, i) => (
        <mesh
          key={`rail-${i}`}
          position={[3.2, 1.82, zPos]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.018, 0.018, 3.3, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
        </mesh>
      ))}

      {/* Animated vertical clothesline bar (aligned along Z-axis) + hanging clothes */}
      <group ref={carriageRef} position={[status === 'EXTENDED' ? 4.45 : 2.15, 1.76, 0]}>
        {/* Vertical clothesline bar */}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.024, 2.0, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.25} />
        </mesh>

        {/* Hanging clothes */}
        {CLOTHES_ITEMS.map((item, idx) => (
          <group key={idx} position={[0, -0.05, item.offset]}>
            {/* Clothespin */}
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[0.04, 0.07, 0.04]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.4} />
            </mesh>
            {/* Garment */}
            <mesh position={[0, -item.height / 2, 0]} castShadow>
              <boxGeometry args={[0.04, item.height, item.width]} />
              <meshStandardMaterial color={item.color} roughness={0.75} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
