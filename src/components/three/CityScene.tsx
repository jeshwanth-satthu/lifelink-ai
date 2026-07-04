import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Environment, ContactShadows, Sparkles, Stars, Html } from '@react-three/drei';
import * as THREE from 'three';

/* ---------- Holographic Earth (background) ---------- */
function HoloEarth() {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.05;
  });
  return (
    <group ref={ref} position={[0, 1.5, -14]} scale={3.2}>
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial
          color="#0B1220"
          emissive="#3B82F6"
          emissiveIntensity={0.18}
          transparent
          opacity={0.55}
          wireframe
        />
      </mesh>
      <mesh scale={1.005}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#06B6D4" transparent opacity={0.04} />
      </mesh>
      {/* Orbiting satellites */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[0, (i / 3) * Math.PI * 2, 0]}>
          <group position={[1.4, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.04, 0.04, 0.04]} />
              <meshBasicMaterial color="#06B6D4" />
            </mesh>
          </group>
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Building ---------- */
type BuildingData = {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  type: 'building' | 'hospital' | 'shelter';
  label?: string;
};

function Building({ data, onHover }: { data: BuildingData; onHover: (b: BuildingData | null) => void }) {
  const ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const emissive = data.type === 'hospital' ? '#10B981' : data.type === 'shelter' ? '#06B6D4' : '#3B82F6';
  const intensity = hovered ? 1.4 : data.type === 'building' ? 0.25 : 0.7;

  return (
    <group position={data.position}>
      <mesh
        ref={ref}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(data);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(null);
          document.body.style.cursor = 'auto';
        }}
        castShadow
        receiveShadow
      >
        <boxGeometry args={data.size} />
        <meshStandardMaterial
          color={data.color}
          emissive={emissive}
          emissiveIntensity={intensity}
          metalness={0.6}
          roughness={0.35}
        />
      </mesh>
      {/* Rooftop marker light */}
      <mesh position={[0, data.size[1] / 2 + 0.02, 0]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshBasicMaterial color={emissive} />
      </mesh>
      {hovered && data.label && (
        <Html center distanceFactor={8} position={[0, data.size[1] + 0.4, 0]}>
          <div className="pointer-events-none whitespace-nowrap rounded-md border border-cyan-400/40 bg-ink-950/90 px-2.5 py-1 font-mono text-[10px] text-cyan-200 shadow-lg">
            {data.label}
          </div>
        </Html>
      )}
    </group>
  );
}

/* ---------- Emergency Marker (floating pulsing beacon) ---------- */
function EmergencyMarker({ position, color, label }: { position: [number, number, number]; color: string; label: string }) {
  const ref = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(s.clock.elapsedTime * 2 + position[0]) * 0.15;
    }
    if (ringRef.current) {
      const m = ringRef.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.4 + Math.sin(s.clock.elapsedTime * 3) * 0.3;
    }
  });
  return (
    <group ref={ref} position={position}>
      <mesh>
        <coneGeometry args={[0.12, 0.3, 4]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]}>
        <ringGeometry args={[0.18, 0.32, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      <Html center distanceFactor={10} position={[0, 0.5, 0]}>
        <div className="pointer-events-none whitespace-nowrap rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider" style={{ borderColor: color, color, background: 'rgba(5,7,11,0.85)' }}>
          {label}
        </div>
      </Html>
    </group>
  );
}

/* ---------- Rescue Helicopter (orbiting) ---------- */
function Helicopter({ radius, speed, phase, color, y }: { radius: number; speed: number; phase: number; color: string; y: number }) {
  const ref = useRef<THREE.Group>(null);
  const rotorRef = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime * speed + phase;
    if (ref.current) {
      ref.current.position.set(Math.cos(t) * radius, y + Math.sin(s.clock.elapsedTime * 1.5) * 0.1, Math.sin(t) * radius);
      ref.current.rotation.y = -t + Math.PI / 2;
    }
    if (rotorRef.current) rotorRef.current.rotation.y += 0.8;
  });
  return (
    <group ref={ref}>
      <mesh castShadow>
        <boxGeometry args={[0.3, 0.12, 0.12]} />
        <meshStandardMaterial color="#0B1220" emissive={color} emissiveIntensity={0.4} metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0.15, 0, 0]}>
        <boxGeometry args={[0.18, 0.04, 0.04]} />
        <meshStandardMaterial color="#0B1220" emissive={color} emissiveIntensity={0.3} />
      </mesh>
      <mesh ref={rotorRef} position={[0, 0.1, 0]}>
        <boxGeometry args={[0.5, 0.01, 0.04]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Searchlight */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
        <coneGeometry args={[0.15, 0.4, 12, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.18} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ---------- Drone ---------- */
function Drone({ radius, speed, phase, y, color }: { radius: number; speed: number; phase: number; y: number; color: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime * speed + phase;
    if (ref.current) {
      ref.current.position.set(Math.cos(t) * radius, y + Math.sin(t * 2) * 0.2, Math.sin(t) * radius);
      ref.current.rotation.y = -t;
    }
  });
  return (
    <group ref={ref}>
      <mesh>
        <boxGeometry args={[0.12, 0.04, 0.12]} />
        <meshStandardMaterial color="#0B1220" emissive={color} emissiveIntensity={0.6} />
      </mesh>
      {[
        [0.08, 0, 0.08],
        [-0.08, 0, 0.08],
        [0.08, 0, -0.08],
        [-0.08, 0, -0.08],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.06, 0.005, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Emergency Vehicle (on roads) ---------- */
function Vehicle({ path, speed, color, offset }: { path: THREE.Vector3[]; speed: number; color: string; offset: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => {
    const t = ((s.clock.elapsedTime * speed + offset) % 1);
    const seg = t * (path.length - 1);
    const i = Math.floor(seg);
    const f = seg - i;
    const a = path[i];
    const b = path[Math.min(i + 1, path.length - 1)];
    if (ref.current) {
      ref.current.position.lerpVectors(a, b, f);
      const dir = new THREE.Vector3().subVectors(b, a).normalize();
      ref.current.rotation.y = Math.atan2(dir.x, dir.z);
    }
  });
  return (
    <group ref={ref}>
      <mesh castShadow>
        <boxGeometry args={[0.1, 0.06, 0.18]} />
        <meshStandardMaterial color="#0B1220" emissive={color} emissiveIntensity={0.8} metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.08, 0.03, 0.1]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

/* ---------- AI Network Beam (vertical light beam between locations) ---------- */
function NetworkBeam({ from, to, color }: { from: [number, number, number]; to: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (ref.current) {
      const m = ref.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.25 + Math.sin(s.clock.elapsedTime * 2 + from[0]) * 0.2;
    }
  });
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  mid.y += 0.6;
  const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
  const points = curve.getPoints(20);
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  return (
    <line>
      <primitive object={geometry} attach="geometry" />
      <lineBasicMaterial color={color} transparent opacity={0.5} />
    </line>
  );
}

/* ---------- Flooded District (water plane) ---------- */
function FloodZone({ position, size }: { position: [number, number, number]; size: [number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (ref.current) {
      const m = ref.current.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = 0.3 + Math.sin(s.clock.elapsedTime * 1.5) * 0.1;
    }
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={position} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial
        color="#0B1220"
        emissive="#3B82F6"
        emissiveIntensity={0.35}
        metalness={0.9}
        roughness={0.1}
        transparent
        opacity={0.85}
      />
    </mesh>
  );
}

/* ---------- Fire Effect (animated cone) ---------- */
function Fire({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  useFrame((s) => {
    if (ref.current) {
      const scale = 1 + Math.sin(s.clock.elapsedTime * 8 + position[0]) * 0.15;
      ref.current.scale.set(scale, 1 + Math.sin(s.clock.elapsedTime * 6) * 0.2, scale);
    }
    if (lightRef.current) {
      lightRef.current.intensity = 1.5 + Math.sin(s.clock.elapsedTime * 10) * 0.5;
    }
  });
  return (
    <group position={position}>
      <mesh ref={ref}>
        <coneGeometry args={[0.12, 0.4, 8]} />
        <meshBasicMaterial color="#EF4444" transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <coneGeometry args={[0.06, 0.2, 8]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.9} />
      </mesh>
      <pointLight ref={lightRef} color="#EF4444" intensity={1.5} distance={2} />
    </group>
  );
}

/* ---------- City Platform ---------- */
function CityPlatform({ onHover }: { onHover: (b: BuildingData | null) => void }) {
  const buildings = useMemo<BuildingData[]>(() => {
    const arr: BuildingData[] = [];
    // Grid of buildings
    const grid = 5;
    for (let x = -grid; x <= grid; x++) {
      for (let z = -grid; z <= grid; z++) {
        if (Math.abs(x) === grid || Math.abs(z) === grid) continue;
        const dist = Math.sqrt(x * x + z * z);
        if (dist > 4.5) continue;
        const h = 0.4 + Math.random() * 1.4 + (4 - dist) * 0.2;
        const isHospital = x === 0 && z === 0;
        const isShelter = (x === 2 && z === -2) || (x === -2 && z === 2);
        arr.push({
          position: [x * 0.55, h / 2, z * 0.55],
          size: [0.4, h, 0.4],
          color: isHospital ? '#0B1220' : isShelter ? '#0B1220' : '#0B1220',
          type: isHospital ? 'hospital' : isShelter ? 'shelter' : 'building',
          label: isHospital ? 'Central Hospital' : isShelter ? `Shelter ${arr.length}` : undefined,
        });
      }
    }
    return arr;
  }, []);

  const vehicles = useMemo(() => {
    const pathH: THREE.Vector3[] = [
      new THREE.Vector3(-2.4, 0.05, 0),
      new THREE.Vector3(2.4, 0.05, 0),
    ];
    const pathV: THREE.Vector3[] = [
      new THREE.Vector3(0, 0.05, -2.4),
      new THREE.Vector3(0, 0.05, 2.4),
    ];
    return [
      { path: pathH, color: '#EF4444', speed: 0.15, offset: 0 },
      { path: pathH, color: '#3B82F6', speed: 0.12, offset: 0.5 },
      { path: pathV, color: '#F59E0B', speed: 0.18, offset: 0.2 },
      { path: pathV, color: '#10B981', speed: 0.14, offset: 0.7 },
    ];
  }, []);

  return (
    <group>
      {/* Platform base */}
      <mesh receiveShadow position={[0, -0.05, 0]}>
        <cylinderGeometry args={[4.2, 4.5, 0.1, 64]} />
        <meshStandardMaterial color="#0B1220" emissive="#3B82F6" emissiveIntensity={0.15} metalness={0.8} roughness={0.4} />
      </mesh>
      {/* Glowing edge ring */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.18, 4.25, 64]} />
        <meshBasicMaterial color="#06B6D4" transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
      {/* Road grid */}
      {[-2, -1, 0, 1, 2].map((i) => (
        <group key={`r${i}`}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[i * 0.55, 0.005, 0]}>
            <planeGeometry args={[0.08, 4.4]} />
            <meshBasicMaterial color="#3B82F6" transparent opacity={0.4} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, i * 0.55]}>
            <planeGeometry args={[4.4, 0.08]} />
            <meshBasicMaterial color="#3B82F6" transparent opacity={0.4} />
          </mesh>
        </group>
      ))}

      {/* Flooded district (lower-left) */}
      <FloodZone position={[-1.5, 0.005, -1.5]} size={[1.6, 1.6]} />

      {/* Buildings */}
      {buildings.map((b, i) => (
        <Building key={i} data={b} onHover={onHover} />
      ))}

      {/* Fire incidents */}
      <Fire position={[1.6, 0.2, 1.2]} />
      <Fire position={[1.8, 0.2, 1.4]} />

      {/* Earthquake damage (collapsed building) */}
      <mesh position={[-1.8, 0.1, 1.6]} rotation={[0.3, 0.4, 0.2]}>
        <boxGeometry args={[0.4, 0.2, 0.4]} />
        <meshStandardMaterial color="#1A2233" emissive="#F59E0B" emissiveIntensity={0.3} />
      </mesh>

      {/* Emergency markers */}
      <EmergencyMarker position={[-1.5, 1.2, -1.5]} color="#3B82F6" label="Flood" />
      <EmergencyMarker position={[1.7, 1.2, 1.3]} color="#EF4444" label="Fire" />
      <EmergencyMarker position={[-1.8, 1.2, 1.6]} color="#F59E0B" label="Quake" />

      {/* Vehicles */}
      {vehicles.map((v, i) => (
        <Vehicle key={i} {...v} />
      ))}

      {/* Helicopters */}
      <Helicopter radius={3.5} speed={0.3} phase={0} color="#EF4444" y={1.8} />
      <Helicopter radius={3.2} speed={0.25} phase={Math.PI} color="#3B82F6" y={2.1} />

      {/* Drones */}
      <Drone radius={2.5} speed={0.6} phase={0} y={1.4} color="#06B6D4" />
      <Drone radius={2.8} speed={0.5} phase={Math.PI / 2} y={1.6} color="#10B981" />

      {/* AI Network beams */}
      <NetworkBeam from={[0, 1, 0]} to={[1.1, 0.8, -1.1]} color="#06B6D4" />
      <NetworkBeam from={[0, 1, 0]} to={[-1.1, 0.8, 1.1]} color="#3B82F6" />
      <NetworkBeam from={[0, 1, 0]} to={[1.6, 0.6, 1.2]} color="#EF4444" />
    </group>
  );
}

/* ---------- Camera Rig (auto-rotate + drag) ---------- */
function CameraRig() {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0.5, 0));
  const angle = useRef(0);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const userOffset = useRef(0);

  useFrame((_, dt) => {
    if (!dragging.current) {
      angle.current += dt * 0.08;
    }
    const a = angle.current + userOffset.current;
    const radius = 7.5;
    camera.position.x = Math.sin(a) * radius;
    camera.position.z = Math.cos(a) * radius;
    camera.position.y = 4.2 + Math.sin(a * 0.5) * 0.3;
    camera.lookAt(target.current);
  });

  return (
    <group
      onPointerDown={(e) => {
        dragging.current = true;
        lastX.current = e.clientX;
      }}
      onPointerUp={() => { dragging.current = false; }}
      onPointerLeave={() => { dragging.current = false; }}
      onPointerMove={(e) => {
        if (dragging.current) {
          const dx = e.clientX - lastX.current;
          userOffset.current += dx * 0.005;
          lastX.current = e.clientX;
        }
      }}
    />
  );
}

/* ---------- Main Scene ---------- */
export default function CityScene() {
  const [hovered, setHovered] = useState<BuildingData | null>(null);

  return (
    <Canvas
      shadows
      dpr={[1, 1.8]}
      camera={{ position: [0, 4.2, 7.5], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#05070B']} />
      <fog attach="fog" args={['#05070B', 8, 22]} />

      <ambientLight intensity={0.25} />
      <directionalLight
        position={[6, 10, 4]}
        intensity={1.2}
        color="#3B82F6"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-5, 3, -5]} intensity={1.5} color="#06B6D4" />
      <pointLight position={[5, 2, 5]} intensity={1} color="#EF4444" distance={10} />

      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.4}>
        <CityPlatform onHover={setHovered} />
      </Float>

      <ContactShadows position={[0, -0.1, 0]} opacity={0.5} scale={12} blur={2.5} far={4} color="#000000" />

      <Sparkles count={60} scale={10} size={2} speed={0.3} color="#06B6D4" opacity={0.6} />
      <Stars radius={50} depth={20} count={800} factor={3} fade speed={1} />

      <HoloEarth />

      <Environment preset="night" />

      <CameraRig />

      {/* Hover info HUD */}
      {hovered && (
        <Html position={[0, 3.5, 0]} center>
          <div className="pointer-events-none rounded-lg border border-cyan-400/40 bg-ink-950/90 px-3 py-2 font-mono text-[10px] text-cyan-200">
            <div className="text-cyan-300">{hovered.label || 'Building'}</div>
            <div className="text-white/50">Type: {hovered.type}</div>
          </div>
        </Html>
      )}
    </Canvas>
  );
}
