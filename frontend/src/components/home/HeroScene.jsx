import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

const COLORS = ["#3B82F6", "#14B8A6", "#F97362"];

function Panel({ position, color }) {
  return (
    <mesh position={position}>
      <planeGeometry args={[2.4, 3.1]} />
      <meshBasicMaterial color={color} transparent opacity={0.88} side={2} />
    </mesh>
  );
}

function Stack() {
  const group = useRef();

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.15;
  });

  return (
    <group ref={group} rotation={[0.15, 0.4, 0]}>
      {COLORS.map((color, i) => (
        <Panel key={color} color={color} position={[i * 0.22 - 0.22, 0, i * 0.35 - 0.35]} />
      ))}
    </group>
  );
}

export default function HeroScene() {
  return (
    <div className="h-40 w-48 shrink-0 cursor-grab active:cursor-grabbing sm:h-48 sm:w-56">
      <Canvas camera={{ position: [0, 0, 6.5], fov: 40 }}>
        <Suspense fallback={null}>
          <Stack />
        </Suspense>
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
      </Canvas>
    </div>
  );
}
