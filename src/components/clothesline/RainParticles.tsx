import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RainParticlesProps {
  active: boolean;
}

const RAIN_COUNT = 260;

export function RainParticles({ active }: RainParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(RAIN_COUNT * 3);
    for (let i = 0; i < RAIN_COUNT; i++) {
      arr[i * 3] = 1.6 + Math.random() * 4.2; // X: over outdoor garden
      arr[i * 3 + 1] = Math.random() * 4.5; // Y: height
      arr[i * 3 + 2] = -2.6 + Math.random() * 5.2; // Z: depth
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current || !active) return;
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < RAIN_COUNT; i++) {
      arr[i * 3 + 1] -= delta * 7.5;
      if (arr[i * 3 + 1] < 0.05) {
        arr[i * 3 + 1] = 4.2 + Math.random() * 0.8;
      }
    }
    posAttr.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#60a5fa"
        size={0.075}
        transparent
        opacity={0.78}
        sizeAttenuation
      />
    </points>
  );
}

