import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Site, SiteHealth } from '@/data/sites';
import { latLonToPlane } from '@/lib/geo';
import { useSceneStore } from '@/state/scene-store';

const PILLAR_HEIGHT = 6;
const DISC_HEIGHT = 0.3;

const colorFor: Record<SiteHealth, string> = {
  healthy:  '#61AFD1',
  watch:    'hsl(31, 100%, 60%)',
  incident: 'hsl(339, 100%, 55%)',
};

type Props = { site: Site };

export function SiteNode({ site }: Props) {
  const [x, , z] = latLonToPlane(site.lat, site.lon);
  const baseY = 0.8;
  const focusedId = useSceneStore((s) => s.focusedSiteId);
  const focus = useSceneStore((s) => s.focusSite);
  const isFocused = focusedId === site.id;
  const isIncident = site.health === 'incident';

  const capRef = useRef<THREE.Mesh>(null);
  const pillarRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const breathe = 0.7 + Math.sin(t * 1.6) * 0.15;     // 0.55 - 0.85
    const pulse   = 1   + Math.sin(t * 4.0) * 0.075;    // 0.925 - 1.075

    if (pillarRef.current) {
      const mat = pillarRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = isIncident ? 0.95 : breathe;
    }
    if (capRef.current && isIncident) {
      capRef.current.scale.setScalar(pulse * 1.15);
    } else if (capRef.current) {
      capRef.current.scale.setScalar(1);
    }
  });

  const color = colorFor[site.health];

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    focus(site.id);
  };

  return (
    <group position={[x, baseY, z]} onClick={handleClick}>
      {/* Disc at base */}
      <mesh position={[0, DISC_HEIGHT / 2, 0]} castShadow>
        <cylinderGeometry args={[1.2, 1.2, DISC_HEIGHT, 32]} />
        <meshStandardMaterial color="#2E7C9E" roughness={0.6} metalness={0.1} emissive={color} emissiveIntensity={0.15} />
      </mesh>

      {/* Pillar */}
      <mesh
        ref={pillarRef}
        position={[0, DISC_HEIGHT + PILLAR_HEIGHT / 2, 0]}
        castShadow
      >
        <cylinderGeometry args={[0.18, 0.18, PILLAR_HEIGHT, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} transparent opacity={0.85} />
      </mesh>

      {/* Glowing cap */}
      <mesh ref={capRef} position={[0, DISC_HEIGHT + PILLAR_HEIGHT + 0.2, 0]}>
        <sphereGeometry args={[0.55, 24, 24]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isFocused ? 2.4 : 1.4} toneMapped={false} />
      </mesh>

      {/* Halo (focused only) */}
      {isFocused && (
        <mesh position={[0, DISC_HEIGHT + PILLAR_HEIGHT + 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.2, 1.6, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}
