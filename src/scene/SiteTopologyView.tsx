import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import { useSceneStore } from '@/state/scene-store';
import { SITE_BY_ID } from '@/data/sites';
import { latLonToPlane } from '@/lib/geo';
import { DEVICES_BY_SITE, type Device, type DeviceRole } from '@/data/devices';
import { useIncidents } from '@/state/incidents-store';

/**
 * Dashboard-side site drill-in view. Renders only when the scene is at
 * drillLevel='site' with a focused site, so the user has clicked "View
 * topology" on the ContextCard.
 *
 * The cluster of devices for this site is laid out in tiered rings — core
 * at top, distribution middle, access bottom, firewall+edge in a small upper
 * ring — connected by faint inter-device links. Hovering a device surfaces
 * extended info. If the site has open incidents, the first core device is
 * highlighted in crimson as the "affected" node.
 *
 * Lives parallel to NeighborBloom (which serves /topology). Two layouts are
 * intentional: dashboard is a glance-deep monitoring view; /topology is the
 * working canvas. Same data, different presentations.
 */

type Tier = 'top' | 'core' | 'distribution' | 'access';
const TIER_PARAMS: Record<Tier, { y: number; radius: number }> = {
  top:          { y:  4.5, radius: 1.8 },   // firewall + edge share this
  core:         { y:  2.5, radius: 2.6 },
  distribution: { y:  0.0, radius: 4.2 },
  access:       { y: -2.0, radius: 5.7 },
};

function tierOf(role: DeviceRole): Tier {
  if (role === 'firewall' || role === 'edge') return 'top';
  if (role === 'core') return 'core';
  if (role === 'distribution') return 'distribution';
  return 'access';
}

const ROLE_COLOR: Record<DeviceRole, string> = {
  core:         '#88C3DD',
  distribution: '#61AFD1',
  access:       '#A8D3E4',
  firewall:     'hsl(31, 100%, 65%)',
  edge:         '#7FB8D6',
};

const INCIDENT_COLOR = 'hsl(339, 100%, 60%)';

export function SiteTopologyView() {
  const drillLevel = useSceneStore((s) => s.drillLevel);
  const focusedSiteId = useSceneStore((s) => s.focusedSiteId);
  const incidents = useIncidents();

  const isActive = drillLevel === 'site' && Boolean(focusedSiteId);
  const site = focusedSiteId ? SITE_BY_ID[focusedSiteId] : null;
  const devices = focusedSiteId ? DEVICES_BY_SITE[focusedSiteId] ?? [] : [];

  // Identify an "affected" device for incident-aware highlighting. Real REAP
  // would correlate incident.device → device hostname; for the demo, the
  // first core device on a site with any open incident is the visual stand-in.
  const affectedHost = useMemo(() => {
    if (!focusedSiteId) return null;
    const hasIncident = incidents.some((i) => i.siteId === focusedSiteId);
    if (!hasIncident) return null;
    return devices.find((d) => d.role === 'core')?.hostname ?? null;
  }, [focusedSiteId, incidents, devices]);

  // World position of the site (anchor for the cluster).
  const center = useMemo(() => {
    if (!site) return new THREE.Vector3();
    const [x, , z] = latLonToPlane(site.lat, site.lon);
    return new THREE.Vector3(x, 11, z);
  }, [site]);

  // Group devices by tier; precompute positions on stable angles per tier.
  const positions = useMemo(() => {
    const map = new Map<string, THREE.Vector3>();
    const byTier: Record<Tier, Device[]> = {
      top: [], core: [], distribution: [], access: [],
    };
    for (const d of devices) byTier[tierOf(d.role)].push(d);
    for (const tier of Object.keys(byTier) as Tier[]) {
      const list = byTier[tier];
      const params = TIER_PARAMS[tier];
      list.forEach((d, i) => {
        const angle = (i / Math.max(1, list.length)) * Math.PI * 2;
        map.set(
          d.hostname,
          new THREE.Vector3(
            center.x + Math.cos(angle) * params.radius,
            center.y + params.y,
            center.z + Math.sin(angle) * params.radius,
          ),
        );
      });
    }
    return map;
  }, [devices, center]);

  // Inter-device links: standard 3-tier physical topology. Each core ↔ each
  // distribution; each distribution ↔ each access; firewall + edge connect
  // to all cores. Drawn as faint filaments — they're context, not the focus.
  const interLinks = useMemo(() => {
    const byRole: Record<DeviceRole, Device[]> = {
      core: [], distribution: [], access: [], firewall: [], edge: [],
    };
    for (const d of devices) byRole[d.role].push(d);
    const pairs: [string, string][] = [];
    for (const c of byRole.core) for (const d of byRole.distribution) pairs.push([c.hostname, d.hostname]);
    for (const d of byRole.distribution) for (const a of byRole.access) pairs.push([d.hostname, a.hostname]);
    for (const f of byRole.firewall) for (const c of byRole.core) pairs.push([f.hostname, c.hostname]);
    for (const e of byRole.edge) for (const c of byRole.core) pairs.push([e.hostname, c.hostname]);
    return pairs;
  }, [devices]);

  // Lerped fade so the whole cluster smoothly appears/disappears with the
  // camera dive instead of pop-in.
  const groupRef = useRef<THREE.Group>(null);
  const fadeRef = useRef(0);
  useFrame(() => {
    const target = isActive ? 1 : 0;
    fadeRef.current += (target - fadeRef.current) * 0.1;
    if (groupRef.current) {
      groupRef.current.visible = fadeRef.current > 0.001;
      groupRef.current.scale.setScalar(0.6 + fadeRef.current * 0.4);
    }
  });

  if (!isActive && fadeRef.current < 0.001) return null;
  if (!site) return null;

  return (
    <group ref={groupRef}>
      {/* Inter-device links — drawn first so devices render over them. */}
      {interLinks.map(([fromHost, toHost], i) => {
        const a = positions.get(fromHost);
        const b = positions.get(toHost);
        if (!a || !b) return null;
        return (
          <Line
            key={i}
            points={[a, b]}
            color="#88C3DD"
            lineWidth={1}
            transparent
            opacity={0.22}
            toneMapped={false}
          />
        );
      })}

      {/* Devices */}
      {devices.map((d) => {
        const pos = positions.get(d.hostname);
        if (!pos) return null;
        return (
          <DeviceNode
            key={d.hostname}
            device={d}
            position={pos}
            affected={affectedHost === d.hostname}
          />
        );
      })}
    </group>
  );
}

function DeviceNode({
  device, position, affected,
}: {
  device: Device;
  position: THREE.Vector3;
  affected: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  // Subtle hover-rise + emissive lift makes it clear which device the tooltip
  // is bound to.
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      const targetY = hovered ? 0.35 : 0;
      const currentY = groupRef.current.position.y - position.y;
      const nextY = position.y + currentY + (targetY - currentY) * 0.18;
      groupRef.current.position.y = nextY;
    }
    if (matRef.current) {
      const baseIntensity = affected ? 1.6 : 1.0;
      const hoverBoost = hovered ? 0.8 : 0;
      const incidentBreath = affected ? Math.sin(t * 4) * 0.25 : 0;
      matRef.current.emissiveIntensity = baseIntensity + hoverBoost + incidentBreath;
    }
  });

  const color = affected ? INCIDENT_COLOR : ROLE_COLOR[device.role];
  const size = affected ? 0.72 : 0.6;

  return (
    <group ref={groupRef} position={position}>
      <mesh
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = ''; }}
      >
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial
          ref={matRef}
          color={color}
          emissive={color}
          emissiveIntensity={affected ? 1.6 : 1.0}
          toneMapped={false}
        />
      </mesh>

      {/* Persistent label (compact) */}
      <Html position={[0, 0.65, 0]} center distanceFactor={20} zIndexRange={[10, 0]}>
        <div className="pointer-events-none whitespace-nowrap font-mono text-[9px] leading-tight text-meridian-200/95">
          {device.hostname}
        </div>
      </Html>

      {/* Hover tooltip — extended info, only when this device is hovered. */}
      {hovered && (
        <Html position={[0.7, 0, 0]} distanceFactor={18} zIndexRange={[20, 10]}>
          <div className="glass pointer-events-none w-[180px] rounded-md px-2.5 py-2 font-mono text-[9.5px] leading-snug text-foreground">
            <div className="mb-1 flex items-center justify-between">
              <span className="font-medium text-meridian-200">{device.hostname}</span>
              {affected && (
                <span className="rounded bg-destructive/15 px-1 py-px text-[8px] uppercase tracking-wider text-destructive">
                  affected
                </span>
              )}
            </div>
            <Row k="role" v={device.role} />
            <Row k="vendor" v={device.vendor} />
            <Row k="ip" v={device.ip} />
            <Row k="version" v={device.version} />
            <Row k="uptime" v={device.uptime} />
            <Row k="config" v={device.lastConfigChange} />
          </div>
        </Html>
      )}
    </group>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-[8.5px] uppercase tracking-wider text-muted-foreground">{k}</span>
      <span className="truncate text-foreground">{v}</span>
    </div>
  );
}
