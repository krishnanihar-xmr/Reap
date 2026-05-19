import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { latLonToPlane } from '@/lib/geo';
import type { Link } from '@/data/topology';
import { SITE_BY_ID } from '@/data/sites';
import { getLinkRuntime, hashSeed } from '@/lib/traffic';
import { getSimSeconds } from '@/state/sim-time-store';
import { useSceneStore } from '@/state/scene-store';

type Props = { link: Link };

// World-y at which links anchor — slightly above the pillar cap so beams pass
// over the glow rather than clipping it.
const PILLAR_TOP = 7.6;

// Boot animation timing.
const LINK_BOOT_DELAY_BASE = 0.85;
const LINK_BOOT_DELAY_JITTER = 0.35;
const LINK_BOOT_DURATION = 0.6;

// Tube radius is tuned so the line reads as a thin filament at the home camera
// distance but still has shading depth (the `ring` term in the fragment uses
// the tube's circumferential UV to fake a glowing core).
const TUBE_RADIUS = 0.22;
const TUBE_TUBULAR_SEGMENTS = 96;
const TUBE_RADIAL_SEGMENTS = 6;

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Fragment encodes traffic as moving dots whose density and speed track
// utilization. gNMI links use a smooth gaussian dot shape (a continuous
// stream); SNMP links use a sharp, sparse pulse (one packet per poll). When
// errorPulse is high, the dot color crossfades to crimson and the eye gets
// pulled toward the misbehaving link.
const FRAGMENT = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uSpeed;
uniform float uDensity;
uniform vec3  uColor;
uniform vec3  uErrorColor;
uniform float uErrorPulse;
uniform float uBrokenAt;
uniform float uOpacity;
uniform float uIsSnmp;
varying vec2 vUv;

float gaussianDot(float frac) {
  // Smooth gaussian bump centered at frac=0.5 — gnmi continuous stream.
  return exp(-pow((frac - 0.5) * 4.0, 2.0));
}

float pulseDot(float frac) {
  // Narrow late-cycle pulse — snmp discrete poll.
  float a = smoothstep(0.78, 0.94, frac);
  float b = 1.0 - smoothstep(0.94, 1.0, frac);
  return a * b;
}

void main() {
  float u = vUv.x;                          // 0..1 along the link
  float v = vUv.y;                          // 0..1 around the tube
  float ring = sin(v * 3.14159265);         // brighter on the silhouette spine

  float phase = u * uDensity - uTime * uSpeed;
  float frac = phase - floor(phase);

  float dotShape = mix(gaussianDot(frac), pulseDot(frac), uIsSnmp);

  // Failed/broken: dots dissolve as u approaches the broken endpoint.
  float reach = smoothstep(uBrokenAt, max(0.0, uBrokenAt - 0.18), u);
  // Soft fade right at the caps so the line doesn't punch through the pillar glow.
  float ends = smoothstep(0.0, 0.04, u) * smoothstep(1.0, 0.96, u);

  vec3 c = mix(uColor, uErrorColor, uErrorPulse);

  // The shader renders the *moving* traffic dots only; the always-visible
  // baseline connection line is drawn separately as a screen-space drei
  // <Line> so it stays a consistent pixel width regardless of camera distance.
  // Failed-link dissolution is preserved via the reach term.
  float curveBase = ring * ends * reach;
  float alpha = curveBase * dotShape * uOpacity;

  // Pre-tonemap bump so additive blending reads as "light," not "paint."
  gl_FragColor = vec4(c * 1.45, alpha);
}
`;

export function NetworkLink({ link }: Props) {
  const a = SITE_BY_ID[link.from];
  const b = SITE_BY_ID[link.to];

  const curve = useMemo(() => {
    const [ax, , az] = latLonToPlane(a.lat, a.lon);
    const [bx, , bz] = latLonToPlane(b.lat, b.lon);
    const start = new THREE.Vector3(ax, PILLAR_TOP, az);
    const end = new THREE.Vector3(bx, PILLAR_TOP, bz);
    const dist = start.distanceTo(end);
    const arc = Math.min(18, dist * 0.18);
    const mid = new THREE.Vector3((ax + bx) / 2, PILLAR_TOP + arc, (az + bz) / 2);
    return new THREE.QuadraticBezierCurve3(start, mid, end);
  }, [a, b]);

  const geometry = useMemo(
    () => new THREE.TubeGeometry(curve, TUBE_TUBULAR_SEGMENTS, TUBE_RADIUS, TUBE_RADIAL_SEGMENTS, false),
    [curve],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  const failed = link.status === 'failed';
  const isSnmp = link.protocol === 'snmp';
  const linkId = `${link.from}-${link.to}`;

  // Deterministic per-link offsets (hashed from id, not random) so a hot reload
  // doesn't re-roll where each link's traffic dissolves or when it boots in.
  const seed = hashSeed(linkId);
  const brokenAt = failed ? 0.55 + seed * 0.15 : 1.0;
  const bootDelay = LINK_BOOT_DELAY_BASE + ((seed * 17.31) % 1) * LINK_BOOT_DELAY_JITTER;

  // Static baseline points: the same curve, truncated at the broken endpoint
  // so failed links render as a short dashed crimson stub rather than a
  // ghost-trail of unbroken cable.
  const baselinePoints = useMemo(() => {
    const sampled = curve.getPoints(32);
    if (!failed) return sampled;
    const cutoff = Math.max(1, Math.floor(sampled.length * brokenAt));
    return sampled.slice(0, cutoff);
  }, [curve, failed, brokenAt]);
  const baselineColor = failed ? '#FF1F5C' : '#88C3DD';
  // drei <Line> forwards the underlying Line2 mesh — its `material` is a
  // LineMaterial. Type as unknown so we can mutate material.opacity each
  // frame without dragging in three/examples types.
  const baselineRef = useRef<{ material: THREE.Material } | null>(null);

  const material = useMemo(
    () => new THREE.ShaderMaterial({
      uniforms: {
        uTime:       { value: 0 },
        uSpeed:      { value: 1.2 },
        uDensity:    { value: 10 },
        uColor:      { value: new THREE.Color(failed ? '#FF8AA3' : '#88C3DD') },
        uErrorColor: { value: new THREE.Color('#FF1F5C') },
        uErrorPulse: { value: 0 },
        uBrokenAt:   { value: brokenAt },
        uOpacity:    { value: 0 },
        uIsSnmp:     { value: isSnmp ? 1 : 0 },
      },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
    [failed, isSnmp, brokenAt],
  );
  useEffect(() => () => material.dispose(), [material]);

  const mountedAt = useRef<number | null>(null);
  // glitchUntil holds a short window of "in the middle of a loss flash" so the
  // crimson tint persists for ~180ms after each error spike rather than
  // strobing on/off frame-to-frame.
  const glitchUntil = useRef(0);
  // Drill fade — global links retreat at site drill since they're not part of
  // the site's internal topology story.
  const drillFadeRef = useRef(1);

  useFrame((state) => {
    const realT = state.clock.elapsedTime;
    if (mountedAt.current === null) mountedAt.current = realT;
    const sinceMount = realT - mountedAt.current;

    // Boot animation runs on real time — pillars/links always rise in fresh
    // session time regardless of where the user has scrubbed.
    const bootT = Math.max(0, Math.min(1, (sinceMount - bootDelay) / LINK_BOOT_DURATION));
    const eased = 1 - Math.pow(1 - bootT, 3);

    // Traffic runtime + shader phase read sim time, so scrubbing the time
    // bar deterministically replays a different past for every link.
    const t = getSimSeconds(realT);
    const rt = getLinkRuntime(linkId, t);

    const u = material.uniforms;
    u.uTime.value = t;

    // Healthy gnmi links should feel like a stream; snmp links should feel
    // like discrete polls. Speed and density both scale with utilization, but
    // the snmp baseline is much slower & sparser.
    const baseSpeed = isSnmp ? 0.45 : 1.4;
    const utilFactor = 0.5 + rt.utilization * 1.5;
    u.uSpeed.value = baseSpeed * utilFactor * (failed ? 0.4 : 1.0);
    u.uDensity.value = isSnmp
      ? 4 + rt.utilization * 4
      : 6 + rt.utilization * 12;

    // Loss glitch — when errorRate spikes past threshold, open a 180ms window.
    if (rt.errorRate > 0.3 && t > glitchUntil.current) {
      glitchUntil.current = t + 0.18;
    }
    const target = t < glitchUntil.current ? 1.0 : 0.0;
    // Asymmetric ease: snap up fast, decay slow — feels like a real glitch.
    const k = target > (u.uErrorPulse.value as number) ? 0.5 : 0.08;
    u.uErrorPulse.value = (u.uErrorPulse.value as number) + (target - (u.uErrorPulse.value as number)) * k;

    // Drill fade — global links retreat at site drill (we're showing the
    // site's internal topology, not its peering).
    const drillTarget = useSceneStore.getState().drillLevel === 'site' ? 0 : 1;
    drillFadeRef.current += (drillTarget - drillFadeRef.current) * 0.08;

    const targetOpacity = failed ? 0.95 : 0.85;
    u.uOpacity.value = eased * targetOpacity * drillFadeRef.current;

    // Baseline opacity follows the same boot + drill envelope. The ref is
    // the Line2 mesh; opacity lives one level deeper on its material.
    const baseMat = baselineRef.current?.material;
    if (baseMat) {
      const targetBase = failed ? 0.8 : 0.62;
      baseMat.opacity = eased * targetBase * drillFadeRef.current;
    }
  });

  return (
    <group>
      <Line
        points={baselinePoints}
        color={baselineColor}
        lineWidth={failed ? 3.2 : 2.6}
        dashed={failed}
        dashSize={failed ? 0.9 : 0}
        gapSize={failed ? 0.7 : 0}
        transparent
        opacity={0}
        toneMapped={false}
        ref={baselineRef as unknown as React.Ref<never>}
      />
      <mesh geometry={geometry} material={material} />
    </group>
  );
}
