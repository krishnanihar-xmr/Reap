import { Canvas } from '@react-three/fiber';
import { Suspense, useMemo } from 'react';
import * as THREE from 'three';
import { Globe } from './Globe';
import { Sites } from './Sites';
import { Links } from './Links';
import { CameraRig } from './CameraRig';
import { FocusController } from './FocusController';
import { FallbackMap } from './FallbackMap';
import { NightOverlay } from './NightOverlay';
import { CloudLayer } from './CloudLayer';
import { NeighborBloom } from './NeighborBloom';
import { PathTrace } from './PathTrace';
import { SiteTopologyView } from './SiteTopologyView';
import { useSceneStore } from '@/state/scene-store';

export function SceneRoot() {
  const clearFocus = useSceneStore((s) => s.clearFocus);

  const webglOk = useMemo(() => {
    try {
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {
      return false;
    }
  }, []);

  if (!webglOk) return <FallbackMap />;

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 35, near: 0.1, far: 1000, position: [180, 110, 180] }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      onPointerMissed={() => clearFocus()}
    >
      <color attach="background" args={['#050C10']} />
      <fog attach="fog" args={['#050C10', 200, 420]} />

      <ambientLight intensity={0.2} />
      <hemisphereLight color="#D7EBF4" groundColor="#050C10" intensity={0.5} />
      <directionalLight position={[80, 120, 60]} intensity={0.7} castShadow shadow-mapSize={[1024, 1024]} />

      <Suspense fallback={null}>
        <Globe />
        <NightOverlay />
        <CloudLayer />
        <Links />
        <Sites />
        <NeighborBloom />
        <PathTrace />
        <SiteTopologyView />
      </Suspense>
      <CameraRig />
      <FocusController />
    </Canvas>
  );
}
