import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { useTopologyStore } from '@/state/topology-store';
import { findShortestPath } from '@/lib/path';
import { SITE_BY_ID } from '@/data/sites';
import { latLonToPlane } from '@/lib/geo';

const PILLAR_TOP = 7.6;
const POINTS_PER_SEGMENT = 32;

/**
 * Path mode: BFS the site graph for src→dst, draw the resolved path as a
 * bright arc above the network, and ride a glowing packet along it. The line
 * stays drawn; the packet loops, making the direction unambiguous.
 */
export function PathTrace() {
  const active = useTopologyStore((s) => s.active);
  const mode = useTopologyStore((s) => s.mode);
  const tracing = useTopologyStore((s) => s.pathTraceActive);
  const srcId = useTopologyStore((s) => s.pathSrcId);
  const dstId = useTopologyStore((s) => s.pathDstId);

  const path = useMemo(() => {
    if (!active || mode !== 'path' || !tracing || !srcId || !dstId) return null;
    return findShortestPath(srcId, dstId);
  }, [active, mode, tracing, srcId, dstId]);

  const segments = useMemo(() => {
    if (!path || path.length < 2) return [];
    const segs: { points: THREE.Vector3[] }[] = [];
    for (let i = 0; i < path.length - 1; i++) {
      const a = SITE_BY_ID[path[i]];
      const b = SITE_BY_ID[path[i + 1]];
      if (!a || !b) continue;
      const [ax, , az] = latLonToPlane(a.lat, a.lon);
      const [bx, , bz] = latLonToPlane(b.lat, b.lon);
      const start = new THREE.Vector3(ax, PILLAR_TOP, az);
      const end = new THREE.Vector3(bx, PILLAR_TOP, bz);
      const dist = start.distanceTo(end);
      const arc = Math.min(18, dist * 0.18);
      const mid = new THREE.Vector3((ax + bx) / 2, PILLAR_TOP + arc, (az + bz) / 2);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      segs.push({ points: curve.getPoints(POINTS_PER_SEGMENT) });
    }
    return segs;
  }, [path]);

  // Precompute total arc length and per-segment cumulative offsets so the
  // packet can travel at constant world-space speed across hops.
  const { totalLength, cumLen } = useMemo(() => {
    const cums: number[] = [];
    let total = 0;
    for (const seg of segments) {
      cums.push(total);
      for (let i = 1; i < seg.points.length; i++) {
        total += seg.points[i - 1].distanceTo(seg.points[i]);
      }
    }
    return { totalLength: total, cumLen: cums };
  }, [segments]);

  const packetRef = useRef<THREE.Mesh>(null);
  const progress = useRef(0); // 0..1 along the entire path

  useFrame((_, delta) => {
    if (segments.length === 0 || !packetRef.current || totalLength === 0) return;
    // Packet covers the full path in ~5 seconds, then loops. Slow enough that
    // the eye can follow the direction across multi-hop traces.
    progress.current = (progress.current + delta / 5) % 1.0;
    const target = progress.current * totalLength;

    // Locate the segment + interpolation parameter.
    let dist = 0;
    for (let s = 0; s < segments.length; s++) {
      const pts = segments[s].points;
      const baseDist = cumLen[s];
      const segLen = (s + 1 < cumLen.length ? cumLen[s + 1] : totalLength) - baseDist;
      if (target <= baseDist + segLen) {
        const within = target - baseDist;
        for (let i = 1; i < pts.length; i++) {
          const d = pts[i - 1].distanceTo(pts[i]);
          if (dist + d >= within) {
            const f = d > 0 ? (within - dist) / d : 0;
            packetRef.current.position.lerpVectors(pts[i - 1], pts[i], f);
            return;
          }
          dist += d;
        }
        return;
      }
      dist = 0;
    }
  });

  if (segments.length === 0) return null;

  return (
    <group>
      {segments.map((seg, i) => (
        <Line
          key={i}
          points={seg.points}
          color="hsl(31, 100%, 62%)"
          lineWidth={2.4}
          transparent
          opacity={0.72}
          toneMapped={false}
        />
      ))}
      <mesh ref={packetRef}>
        <sphereGeometry args={[0.55, 16, 16]} />
        <meshStandardMaterial
          color="hsl(31, 100%, 78%)"
          emissive="hsl(31, 100%, 60%)"
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
