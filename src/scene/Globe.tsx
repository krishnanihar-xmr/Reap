import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { feature } from 'topojson-client';
import { geoEquirectangular, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { PLANE_WIDTH, PLANE_DEPTH } from '@/lib/geo';
import { useSceneStore } from '@/state/scene-store';

const EXTRUDE = 0.8;

export function Globe() {
  const [geo, setGeo] = useState<FeatureCollection | null>(null);
  // Drill fade — at site-level the world recedes to a dim ambient backdrop.
  const oceanMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const continentMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const fadeRef = useRef(1);

  useFrame(() => {
    const target = useSceneStore.getState().drillLevel === 'site' ? 0.18 : 1.0;
    fadeRef.current += (target - fadeRef.current) * 0.08;
    if (oceanMatRef.current) oceanMatRef.current.opacity = fadeRef.current;
    if (continentMatRef.current) continentMatRef.current.opacity = Math.max(0.05, fadeRef.current * 0.7);
  });

  useEffect(() => {
    fetch('/world-110m.json')
      .then((r) => r.json())
      .then((topo) => {
        const fc = feature(topo, topo.objects.countries) as unknown as FeatureCollection;
        setGeo(fc);
      });
  }, []);

  const continentMesh = useMemo(() => {
    if (!geo) return null;

    const projection = geoEquirectangular()
      .scale(PLANE_WIDTH / (2 * Math.PI))
      .translate([0, 0]);

    const pathGen = geoPath(projection);
    const shapes: THREE.Shape[] = [];

    for (const f of geo.features as Feature<Geometry>[]) {
      const d = pathGen(f);
      if (!d) continue;
      shapes.push(...svgPathToShapes(d));
    }

    const geom = new THREE.ExtrudeGeometry(shapes, { depth: EXTRUDE, bevelEnabled: false });
    geom.rotateX(-Math.PI / 2);
    geom.scale(1, 1, PLANE_DEPTH / PLANE_WIDTH);
    geom.computeVertexNormals();
    return geom;
  }, [geo]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[PLANE_WIDTH, PLANE_DEPTH]} />
        <meshStandardMaterial
          ref={oceanMatRef}
          color="#102C37"
          roughness={0.95}
          metalness={0}
          transparent
        />
      </mesh>

      {continentMesh && (
        <mesh geometry={continentMesh} castShadow receiveShadow>
          <meshStandardMaterial
            ref={continentMatRef}
            color="#173E4F"
            roughness={0.85}
            metalness={0.05}
            flatShading
            transparent
          />
        </mesh>
      )}
    </group>
  );
}

function svgPathToShapes(d: string): THREE.Shape[] {
  // d3 equirectangular emits SVG coords where +y is south (screen down). We negate y
  // so the shape's 2D y becomes +lat, which after `rotateX(-π/2)` maps to world -z
  // (north at -z) — matching `latLonToPlane`'s convention so sites and continents agree.
  const out: THREE.Shape[] = [];
  let current: THREE.Shape | null = null;
  const tokens = d.match(/[MLZ][^MLZ]*/g);
  if (!tokens) return out;
  for (const t of tokens) {
    const cmd = t[0];
    const nums = t
      .slice(1)
      .trim()
      .split(/[ ,]+/)
      .filter(Boolean)
      .map(Number);
    if (cmd === 'M') {
      current = new THREE.Shape();
      current.moveTo(nums[0], -nums[1]);
      out.push(current);
      for (let i = 2; i < nums.length; i += 2) current.lineTo(nums[i], -nums[i + 1]);
    } else if (cmd === 'L' && current) {
      for (let i = 0; i < nums.length; i += 2) current.lineTo(nums[i], -nums[i + 1]);
    } else if (cmd === 'Z' && current) {
      current.closePath();
    }
  }
  return out;
}
