import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useSceneStore } from '@/state/scene-store';

// Camera sits due south of the world, high above, looking due north at the origin.
// This puts north at the top of the viewport, south (Antarctica) at the bottom,
// east on the right, west on the left, with a ~40° depression for a 3D map feel.
const HOME_POSITION = new THREE.Vector3(0, 130, 150);
const HOME_LOOKAT = new THREE.Vector3(0, 0, -10);
const SPRING = 0.08;

export function CameraRig() {
  const { camera } = useThree();
  const mode = useSceneStore((s) => s.cameraMode);
  const reducedMotion = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    camera.position.copy(HOME_POSITION);
    camera.lookAt(HOME_LOOKAT);
  }, [camera]);

  useFrame(() => {
    if (mode !== 'ambient') return;
    const t = reducedMotion.current ? 1 : SPRING;
    camera.position.lerp(HOME_POSITION, t);
    camera.lookAt(HOME_LOOKAT);
  });

  return null;
}
