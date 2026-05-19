import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useSceneStore, type DrillLevel } from '@/state/scene-store';
import { SITE_BY_ID } from '@/data/sites';
import { latLonToPlane } from '@/lib/geo';

const SPRING = 0.08;

// Two-level camera framing for a focused site:
//  - global : 3/4 view from a comfortable distance, pillar fills mid-frame.
//  - site   : dives much closer, higher pitch, looks at the neighbor ring
//             altitude (matches RING_Y in NeighborBloom so the cluster sits
//             at the center of the viewport).
const PARAMS: Record<DrillLevel, { radius: number; height: number; lookY: number }> = {
  global: { radius: 28, height: 22, lookY: 4 },
  site:   { radius: 13, height: 14, lookY: 10.5 },
};

export function FocusController() {
  const { camera } = useThree();
  const focusedId = useSceneStore((s) => s.focusedSiteId);
  const drillLevel = useSceneStore((s) => s.drillLevel);
  const target = useRef(new THREE.Vector3());
  const desiredPos = useRef(new THREE.Vector3());
  const lookAt = useRef(new THREE.Vector3());
  const reduced = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (!focusedId) return;
    const s = SITE_BY_ID[focusedId];
    if (!s) return;
    const [x, , z] = latLonToPlane(s.lat, s.lon);
    const params = PARAMS[drillLevel];

    // Pull the camera along the radial-outward direction so it always sits
    // "outside" the site from the world's center — keeps continents in frame
    // at global level and isolates the site at drill level.
    const dir = new THREE.Vector3(x, 0, z).normalize();
    desiredPos.current.set(
      x + dir.x * params.radius,
      params.height,
      z + dir.z * params.radius,
    );
    lookAt.current.set(x, params.lookY, z);
  }, [focusedId, drillLevel]);

  useFrame(() => {
    if (!focusedId) return;
    const t = reduced.current ? 1 : SPRING;
    camera.position.lerp(desiredPos.current, t);
    target.current.lerp(lookAt.current, t);
    camera.lookAt(target.current);
  });

  return null;
}
