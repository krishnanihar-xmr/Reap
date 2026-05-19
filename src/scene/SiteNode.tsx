import { useMemo, useRef } from 'react';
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

// Boot animation timing: pillars rise in a wave from west to east.
const BOOT_DURATION = 0.6;
const BOOT_STAGGER_BY_INDEX = 0.07;

// Sonar ping cycle in seconds — incident sites pulse much faster
const PING_PERIOD_HEALTHY = 5.4;
const PING_PERIOD_INCIDENT = 1.6;

type Props = { site: Site; index: number };

export function SiteNode({ site, index }: Props) {
  const [x, , z] = latLonToPlane(site.lat, site.lon);
  const baseY = 0.8;
  const focusedId = useSceneStore((s) => s.focusedSiteId);
  const focus = useSceneStore((s) => s.focusSite);
  const drillLevel = useSceneStore((s) => s.drillLevel);
  const isFocused = focusedId === site.id;
  const isIncident = site.health === 'incident';
  // At site drill, non-focused pillars retreat to zero so the focused site
  // becomes the universe. Lerped each frame for a smooth dissolve.
  const drillFadeRef = useRef(1);

  const groupRef = useRef<THREE.Group>(null);
  const capRef = useRef<THREE.Mesh>(null);
  const pillarRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);

  // Per-site phase offset so pings don't fire in lockstep across the world
  const pingPhase = useMemo(() => Math.random() * 4, []);
  // Snapshot the time the pillar mounted, used for boot-up scale animation
  const mountedAt = useRef<number | null>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (mountedAt.current === null) mountedAt.current = t;
    const sinceMount = t - mountedAt.current;

    // Boot animation: pillar height scales from 0 to 1 over BOOT_DURATION, staggered by site index
    const bootDelay = index * BOOT_STAGGER_BY_INDEX;
    const bootT = Math.max(0, Math.min(1, (sinceMount - bootDelay) / BOOT_DURATION));
    const bootEased = 1 - Math.pow(1 - bootT, 3); // ease-out cubic
    if (groupRef.current) {
      groupRef.current.scale.y = bootEased;
    }

    // Drill fade: non-focused sites dissolve to 0 at site drill, focused sites
    // stay full. Lerp at 0.1 for a ~half-second transition that matches the
    // camera dive.
    const drillTarget = drillLevel === 'site' && !isFocused ? 0 : 1;
    drillFadeRef.current += (drillTarget - drillFadeRef.current) * 0.1;
    const fade = drillFadeRef.current;

    // After boot completes, run the breathing/pulse animation
    const breathe = 0.7 + Math.sin(t * 1.6) * 0.15;
    const pulse   = 1   + Math.sin(t * 4.0) * 0.075;
    if (pillarRef.current) {
      const mat = pillarRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = (isIncident ? 0.95 : breathe) * fade;
    }
    if (capRef.current && isIncident) {
      capRef.current.scale.setScalar(pulse * 1.15);
    } else if (capRef.current) {
      capRef.current.scale.setScalar(1);
    }
    // Cap material follows the fade too so the glow doesn't outlive the pillar.
    if (capRef.current) {
      const capMat = capRef.current.material as THREE.MeshStandardMaterial;
      capMat.opacity = fade;
      capMat.transparent = true;
    }

    // Sonar ping: a thin ring expands from the disc and fades. Hold off until
    // the boot wave has finished so the ping doesn't fire from a half-risen pillar.
    if (bootEased >= 1 && ringRef.current && ringMatRef.current) {
      const period = isIncident ? PING_PERIOD_INCIDENT : PING_PERIOD_HEALTHY;
      const phase = ((t + pingPhase) % period) / period; // 0..1
      const scale = 1 + phase * 5; // starts at disc radius, expands to ~6x
      ringRef.current.scale.x = scale;
      ringRef.current.scale.z = scale;
      // Easing: visible early, fades to nothing
      ringMatRef.current.opacity = (1 - phase) * (1 - phase) * (isIncident ? 0.6 : 0.35) * fade;
    }
  });

  const color = colorFor[site.health];

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    focus(site.id);
  };

  return (
    <group ref={groupRef} position={[x, baseY, z]} onClick={handleClick}>
      {/* Sonar ping ring (lives at the base, expands outward) */}
      <mesh
        ref={ringRef}
        position={[0, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[1.2, 1.32, 64]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color={color}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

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
