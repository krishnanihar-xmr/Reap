import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import { useSceneStore } from '@/state/scene-store';
import { useTopologyStore } from '@/state/topology-store';
import { SITE_BY_ID } from '@/data/sites';
import { latLonToPlane } from '@/lib/geo';
import { DEVICES_BY_SITE, type Device } from '@/data/devices';

const RING_RADIUS = 5.5;
const CAP_WORLD_Y = 0.8 + 0.3 + 6 + 0.2; // disc + pillar + cap offset, matches SiteNode
const RING_Y = CAP_WORLD_Y + 3.5;

const ROLE_COLOR: Record<Device['role'], string> = {
  core:         '#88C3DD',
  distribution: '#61AFD1',
  access:       '#A8D3E4',
  firewall:     'hsl(31, 100%, 65%)',
  edge:         '#7FB8D6',
};

/**
 * When the Topology page is in "site" mode and a site is focused, render a
 * ring of mock device glyphs above that site, connected back to the pillar
 * cap by thin filaments. Hostnames hover next to each glyph.
 */
export function NeighborBloom() {
  const active = useTopologyStore((s) => s.active);
  const mode = useTopologyStore((s) => s.mode);
  const focusedSiteId = useSceneStore((s) => s.focusedSiteId);

  if (!active || mode !== 'site' || !focusedSiteId) return null;
  const site = SITE_BY_ID[focusedSiteId];
  if (!site) return null;

  const devices = DEVICES_BY_SITE[focusedSiteId] ?? [];
  const [sx, , sz] = latLonToPlane(site.lat, site.lon);
  const center = new THREE.Vector3(sx, RING_Y, sz);
  const capPos = new THREE.Vector3(sx, CAP_WORLD_Y, sz);

  return (
    <group key={focusedSiteId}>
      {devices.map((d, i) => (
        <Neighbor
          key={d.hostname}
          device={d}
          center={center}
          capPos={capPos}
          index={i}
          count={devices.length}
        />
      ))}
    </group>
  );
}

function Neighbor({
  device, center, capPos, index, count,
}: {
  device: Device;
  center: THREE.Vector3;
  capPos: THREE.Vector3;
  index: number;
  count: number;
}) {
  const angle = (index / count) * Math.PI * 2;
  const target = useMemo(
    () => new THREE.Vector3(
      center.x + Math.cos(angle) * RING_RADIUS,
      center.y,
      center.z + Math.sin(angle) * RING_RADIUS,
    ),
    [center, angle],
  );

  const groupRef = useRef<THREE.Group>(null);
  const mountedAt = useRef<number | null>(null);
  const livePos = useRef(new THREE.Vector3());
  const linePoints = useRef<[THREE.Vector3, THREE.Vector3]>([
    capPos.clone(),
    target.clone(),
  ]);

  useEffect(() => {
    mountedAt.current = null;
  }, [device.hostname]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (mountedAt.current === null) mountedAt.current = t;
    const since = t - mountedAt.current;
    const delay = index * 0.06;
    const bootT = Math.max(0, Math.min(1, (since - delay) / 0.45));
    const eased = 1 - Math.pow(1 - bootT, 3);

    if (groupRef.current) {
      groupRef.current.scale.setScalar(eased);
      const y = target.y + Math.sin(t * 0.9 + index * 1.7) * 0.18;
      groupRef.current.position.set(target.x, y, target.z);
      livePos.current.set(target.x, y, target.z);
      linePoints.current = [capPos, livePos.current];
    }
  });

  const color = ROLE_COLOR[device.role];

  return (
    <group>
      <Line
        points={[capPos, target]}
        color={color}
        lineWidth={1}
        transparent
        opacity={0.35}
        toneMapped={false}
      />
      <group ref={groupRef} position={target}>
        <mesh>
          <boxGeometry args={[0.55, 0.55, 0.55]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.1}
            toneMapped={false}
          />
        </mesh>
        <Html position={[0, 0.7, 0]} center distanceFactor={30} zIndexRange={[5, 0]}>
          <div className="pointer-events-none flex flex-col items-center gap-px whitespace-nowrap font-mono text-[9px] leading-tight text-meridian-200/95">
            <span>{device.hostname}</span>
            <span className="text-[8px] text-meridian-400/80">{device.vendor} · {device.role}</span>
          </div>
        </Html>
      </group>
    </group>
  );
}
