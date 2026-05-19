import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PLANE_WIDTH, PLANE_DEPTH } from '@/lib/geo';
import { getSimDate } from '@/state/sim-time-store';

/**
 * Day/night terminator. A translucent overlay just above the continents that
 * darkens the night hemisphere and emits a warm dawn/dusk band where the
 * terminator crosses. Sun position is derived from the simulated wall clock,
 * so scrubbing the time bar walks the terminator across the planet.
 *
 * The flat world plane fakes a spherical terminator by converting world XZ
 * back into (lat, lon), reconstructing the surface normal on a unit sphere,
 * and dotting it with a sun direction at the subsolar longitude.
 */
const VERTEX = /* glsl */ `
varying vec3 vWorldPos;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform float uSunLon;
uniform float uPlaneHalfW;
uniform float uPlaneHalfD;
varying vec3 vWorldPos;

void main() {
  float lon = (vWorldPos.x / uPlaneHalfW) * 3.14159265;
  float lat = (-vWorldPos.z / uPlaneHalfD) * 1.57079633;
  float cosLat = cos(lat);

  // Dot product of surface normal with sun direction (sun fixed on equator).
  float d = cosLat * cos(lon - uSunLon);

  // Wide, gentle penumbra — the night side fades in over a soft arc instead
  // of a hard band, so there is no moving line crossing the world.
  float dayFactor = smoothstep(-0.25, 0.40, d);
  vec3 nightColor = vec3(0.02, 0.06, 0.10);
  float alpha = (1.0 - dayFactor) * 0.45;

  gl_FragColor = vec4(nightColor, alpha);
}
`;

function sunLonRad(date: Date): number {
  // Subsolar longitude (degrees): at UTC noon, sun is over lon=0; the planet
  // rotates -15°/h east-to-west as the day advances.
  const utcH = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const deg = (12 - utcH) * 15;
  return (deg * Math.PI) / 180;
}

export function NightOverlay() {
  const material = useMemo(
    () => new THREE.ShaderMaterial({
      uniforms: {
        uSunLon:     { value: sunLonRad(getSimDate()) },
        uPlaneHalfW: { value: PLANE_WIDTH / 2 },
        uPlaneHalfD: { value: PLANE_DEPTH / 2 },
      },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    material.uniforms.uSunLon.value = sunLonRad(getSimDate());
  });

  // y=0.85 sits just above the continent extrusion (0..0.8) so both ocean and
  // continents are tinted at night. renderOrder = -10 plus depthWrite=false
  // ensures pillars draw on top untouched (they should stay bright at night).
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.85, 0]} renderOrder={-10} material={material}>
      <planeGeometry args={[PLANE_WIDTH, PLANE_DEPTH]} />
    </mesh>
  );
}
