import { useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { SensorPayload } from '../../types/sensorData';
import { RoomLighting } from '../lighting/RoomLighting';
import { Clothesline3D } from '../clothesline/Clothesline3D';
import { RainParticles } from '../clothesline/RainParticles';

interface SmartHomeSceneProps {
  sensorData: SensorPayload;
  resetTrigger: number;
}

const DEFAULT_CAMERA_POS: [number, number, number] = [8.5, 6.8, 9.2];
const DEFAULT_TARGET: [number, number, number] = [0.8, 0.9, 0];

function HouseModel({ sensorData }: { sensorData: SensorPayload }) {
  const { lightStatus, rainDetected, clotheslineStatus, servoAngle } = sensorData;

  return (
    <group>
      {/* Base Ground Platform */}
      <mesh position={[0.8, -0.15, 0]} receiveShadow>
        <boxGeometry args={[10.5, 0.3, 6.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>

      {/* Outdoor Garden Lawn */}
      <mesh position={[3.6, 0.01, 0]} receiveShadow>
        <boxGeometry args={[4.6, 0.04, 5.8]} />
        <meshStandardMaterial
          color={rainDetected ? '#14532d' : '#166534'}
          roughness={rainDetected ? 0.35 : 0.85}
          metalness={rainDetected ? 0.15 : 0.0}
        />
      </mesh>

      {/* Garden Stepping Stones */}
      {[-1.5, -0.6, 0.3, 1.2].map((z, idx) => (
        <mesh key={idx} position={[2.6, 0.04, z]} receiveShadow>
          <boxGeometry args={[0.55, 0.03, 0.42]} />
          <meshStandardMaterial color="#64748b" roughness={0.8} />
        </mesh>
      ))}

      {/* Living Room Floor (Warm Wood) */}
      <mesh position={[-1.2, 0.02, 0]} receiveShadow>
        <boxGeometry args={[4.8, 0.06, 5.2]} />
        <meshStandardMaterial color="#785130" roughness={0.65} />
      </mesh>

      {/* Area Rug */}
      <mesh position={[-0.9, 0.06, 0.1]} receiveShadow>
        <boxGeometry args={[2.5, 0.02, 2.2]} />
        <meshStandardMaterial color="#334155" roughness={0.95} />
      </mesh>

      {/* Back Wall */}
      <mesh position={[-1.2, 1.4, -2.55]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 2.8, 0.14]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>

      {/* Left Wall */}
      <mesh position={[-3.53, 1.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 2.8, 5.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>

      {/* Right Wall (Facing Garden, with Window & Door) */}
      <group position={[1.15, 0, 0]}>
        {/* Lower wall section */}
        <mesh position={[0, 0.45, -1.2]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 0.9, 2.7]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
        </mesh>
        {/* Upper wall section */}
        <mesh position={[0, 2.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 0.9, 5.2]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
        </mesh>
        {/* Door Frame & Door */}
        <mesh position={[0, 1.05, 1.55]} castShadow receiveShadow>
          <boxGeometry args={[0.16, 2.1, 0.95]} />
          <meshStandardMaterial color="#475569" roughness={0.6} />
        </mesh>
        {/* Glowing Window */}
        <mesh position={[0, 1.4, -1.1]}>
          <boxGeometry args={[0.1, 1.0, 1.4]} />
          <meshStandardMaterial
            color={lightStatus ? '#fef08a' : '#38bdf8'}
            emissive={lightStatus ? '#f59e0b' : '#0284c7'}
            emissiveIntensity={lightStatus ? 1.15 : 0.15}
            transparent
            opacity={0.75}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Cutaway Roof Rim (Partial architectural roof) */}
      <mesh position={[-1.2, 2.82, -2.1]} castShadow receiveShadow>
        <boxGeometry args={[5.1, 0.12, 1.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      <mesh position={[-3.15, 2.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 0.12, 5.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>

      {/* Right-Side Patio Roof (Covers retracted clothesline) */}
      <group>
        <mesh position={[2.25, 2.65, 0.2]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.12, 3.8]} />
          <meshStandardMaterial color="#1e293b" roughness={0.55} />
        </mesh>
        {/* Support Pillars for Right Roof */}
        <mesh position={[3.25, 1.32, -1.5]} castShadow receiveShadow>
          <cylinderGeometry args={[0.06, 0.06, 2.65, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[3.25, 1.32, 1.9]} castShadow receiveShadow>
          <cylinderGeometry args={[0.06, 0.06, 2.65, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>

      {/* Living Room Furniture: Sofa */}
      <group position={[-2.4, 0.05, -0.3]}>
        {/* Sofa Base */}
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.44, 2.2]} />
          <meshStandardMaterial color="#475569" roughness={0.85} />
        </mesh>
        {/* Sofa Backrest */}
        <mesh position={[-0.36, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.5, 2.2]} />
          <meshStandardMaterial color="#334155" roughness={0.85} />
        </mesh>
        {/* Sofa Armrests */}
        <mesh position={[0, 0.42, 1.0]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.36, 0.2]} />
          <meshStandardMaterial color="#334155" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.42, -1.0]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.36, 0.2]} />
          <meshStandardMaterial color="#334155" roughness={0.85} />
        </mesh>
      </group>

      {/* Coffee Table */}
      <group position={[-0.9, 0.05, -0.2]}>
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.75, 0.08, 1.2]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.3} roughness={0.4} />
        </mesh>
        {[
          [-0.3, -0.5],
          [0.3, -0.5],
          [-0.3, 0.5],
          [0.3, 0.5],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.14, lz]} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 0.28, 8]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} />
          </mesh>
        ))}
      </group>

      {/* TV Console on Back Wall */}
      <group position={[-1.0, 0.05, -2.15]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.44, 0.45]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.85, -0.1]} castShadow>
          <boxGeometry args={[1.45, 0.78, 0.06]} />
          <meshStandardMaterial color="#020617" roughness={0.2} metalness={0.6} />
        </mesh>
      </group>

      {/* Indoor Plant */}
      <group position={[-3.0, 0.05, 1.9]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.16, 0.44, 16]} />
          <meshStandardMaterial color="#b45309" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.62, 0]} castShadow>
          <dodecahedronGeometry args={[0.32, 1]} />
          <meshStandardMaterial color="#15803d" roughness={0.8} />
        </mesh>
      </group>

      {/* Smart Ceiling Lighting */}
      <RoomLighting lightOn={lightStatus} />

      {/* Automatic Clothesline */}
      <Clothesline3D status={clotheslineStatus} servoAngle={servoAngle} />

      {/* Rain Particles */}
      <RainParticles active={rainDetected} />
    </group>
  );
}

function SceneControls({ resetTrigger }: { resetTrigger: number }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);

  useEffect(() => {
    if (resetTrigger > 0 && controlsRef.current) {
      controlsRef.current.object.position.set(...DEFAULT_CAMERA_POS);
      controlsRef.current.target.set(...DEFAULT_TARGET);
      controlsRef.current.update();
    }
  }, [resetTrigger]);

  return (
    <OrbitControls
      ref={controlsRef}
      target={DEFAULT_TARGET}
      enableDamping
      dampingFactor={0.07}
      minDistance={5}
      maxDistance={18}
      maxPolarAngle={Math.PI / 2 - 0.05}
    />
  );
}

export function SmartHomeScene({ sensorData, resetTrigger }: SmartHomeSceneProps) {
  return (
    <Canvas
      shadows
      camera={{ position: DEFAULT_CAMERA_POS, fov: 42 }}
      className="w-full h-full"
    >
      <color attach="background" args={['#080e1a']} />

      <ambientLight intensity={0.45} />
      <directionalLight
        position={[8, 12, 8]}
        intensity={1.15}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />

      <HouseModel sensorData={sensorData} />

      <ContactShadows
        position={[0.8, -0.01, 0]}
        opacity={0.45}
        scale={16}
        blur={2}
        far={4}
      />

      <SceneControls resetTrigger={resetTrigger} />
    </Canvas>
  );
}
