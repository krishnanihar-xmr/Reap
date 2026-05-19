import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { useSceneStore } from '@/state/scene-store';

const AMBIENT_RADIUS = 180;
const AMBIENT_HEIGHT = 110;

export function CameraRig() {
  const { camera } = useThree();
  const yawRef = useRef(0);
  const mode = useSceneStore((s) => s.cameraMode);
  const reducedMotion = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    camera.position.set(AMBIENT_RADIUS, AMBIENT_HEIGHT, AMBIENT_RADIUS);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  useFrame((_, dt) => {
    if (mode !== 'ambient' || reducedMotion.current) return;
    yawRef.current += dt * (Math.PI / 180) * 3; // ~3 deg/s
    const r = AMBIENT_RADIUS;
    camera.position.x = Math.cos(yawRef.current) * r;
    camera.position.z = Math.sin(yawRef.current) * r;
    camera.position.y = AMBIENT_HEIGHT + Math.sin(yawRef.current / 4) * 8;
    camera.lookAt(0, 0, 0);
  });

  return null;
}
