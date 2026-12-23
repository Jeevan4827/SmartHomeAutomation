import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RoomLightingProps {
  lightOn: boolean;
}

export function RoomLighting({ lightOn }: RoomLightingProps) {
  const pointLightRef = useRef<THREE.PointLight>(null);
  const bulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const haloMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const currentIntensity = useRef(lightOn ? 1 : 0);

  useFrame((_, delta) => {
    const target = lightOn ? 1 : 0;
    currentIntensity.current = THREE.MathUtils.lerp(
      currentIntensity.current,
      target,
      Math.min(1, delta * 6)
    );

    const t = currentIntensity.current;

    if (pointLightRef.current) {
      pointLightRef.current.intensity = t * 18;
    }
    if (bulbMatRef.current) {
      bulbMatRef.current.emissiveIntensity = 0.15 + t * 2.4;
    }
    if (haloMatRef.current) {
      haloMatRef.current.opacity = t * 0.22;
    }
  });

  return (
    <group position={[-0.6, 2.55, -0.2]}>
      {/* Ceiling fixture mount */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.22, 0.08, 24]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Warm LED ceiling diffuser */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.28, 0.24, 0.08, 32]} />
        <meshStandardMaterial
          ref={bulbMatRef}
          color="#fef3c7"
          emissive="#fbbf24"
          emissiveIntensity={lightOn ? 2.5 : 0.15}
          roughness={0.2}
        />
      </mesh>

      {/* Subtle volumetric-style halo */}
      <mesh position={[0, -0.1, 0]}>
        <sphereGeometry args={[0.65, 24, 24]} />
        <meshBasicMaterial
          ref={haloMatRef}
          color="#fde68a"
          transparent
          opacity={lightOn ? 0.22 : 0}
          depthWrite={false}
        />
      </mesh>

      {/* Warm living room point light */}
      <pointLight
        ref={pointLightRef}
        position={[0, -0.15, 0]}
        color="#ffcf70"
        intensity={lightOn ? 18 : 0}
        distance={9}
        decay={1.8}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
    </group>
  );
}

