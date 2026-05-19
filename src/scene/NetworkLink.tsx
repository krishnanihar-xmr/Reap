import { useMemo } from 'react';
import * as THREE from 'three';
import { QuadraticBezierLine } from '@react-three/drei';
import { latLonToPlane } from '@/lib/geo';
import type { Link } from '@/data/topology';
import { SITE_BY_ID } from '@/data/sites';

type Props = { link: Link };

const PILLAR_TOP = 6.8 + 0.8;

export function NetworkLink({ link }: Props) {
  const a = SITE_BY_ID[link.from];
  const b = SITE_BY_ID[link.to];

  const { start, end, mid } = useMemo(() => {
    const [ax, , az] = latLonToPlane(a.lat, a.lon);
    const [bx, , bz] = latLonToPlane(b.lat, b.lon);
    const start = new THREE.Vector3(ax, PILLAR_TOP, az);
    const end = new THREE.Vector3(bx, PILLAR_TOP, bz);
    const distance = start.distanceTo(end);
    const arcHeight = Math.min(18, distance * 0.18);
    const mid = new THREE.Vector3(
      (ax + bx) / 2,
      PILLAR_TOP + arcHeight,
      (az + bz) / 2,
    );
    return { start, end, mid };
  }, [a, b]);

  const failed = link.status === 'failed';
  const color = failed ? '#FF1F5C' : '#88C3DD';

  return (
    <QuadraticBezierLine
      start={start}
      end={end}
      mid={mid}
      color={color}
      lineWidth={failed ? 2 : 1}
      dashed={failed}
      dashSize={1.2}
      gapSize={0.8}
      transparent
      opacity={failed ? 0.95 : 0.55}
    />
  );
}
