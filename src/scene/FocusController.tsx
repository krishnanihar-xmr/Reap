import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useSceneStore } from '@/state/scene-store';
import { SITE_BY_ID } from '@/data/sites';
import { latLonToPlane } from '@/lib/geo';

const SPRING = 0.08;
const FOCUS_RADIUS = 28;
const FOCUS_HEIGHT = 22;

export function FocusController() {
  const { camera } = useThree();
  const focusedId = useSceneStore((s) => s.focusedSiteId);
  const target = useRef(new THREE.Vector3());
  const desiredPos = useRef(new THREE.Vector3());
  const lookAt = useRef(new THREE.Vector3());
  const reduced = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (!focusedId) return;
    const s = SITE_BY_ID[focusedId];
    if (!s) return;
    const [x, , z] = latLonToPlane(s.lat, s.lon);

    const dir = new THREE.Vector3(x, 0, z).normalize();
    desiredPos.current.set(
      x + dir.x * FOCUS_RADIUS,
      FOCUS_HEIGHT,
      z + dir.z * FOCUS_RADIUS,
    );
    lookAt.current.set(x, 4, z);
  }, [focusedId]);

  useFrame(() => {
    if (!focusedId) return;
    const t = reduced.current ? 1 : SPRING;
    camera.position.lerp(desiredPos.current, t);
    target.current.lerp(lookAt.current, t);
    camera.lookAt(target.current);
  });

  return null;
}
