// Mocked time-varying telemetry. Deterministic given (id, t) — same id at the
// same t always returns the same values, which is what makes the time scrubber
// honest: scrubbing back to T shows the link exactly as it appeared at T.

export type LinkRuntime = {
  utilization: number;  // 0..1
  errorRate: number;    // 0..1, sharp rare spikes
};

/** Deterministic 0..1 seed derived from a string id (FNV-1a, normalized). */
export function hashSeed(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  }
  // Project into 0..1 in a way that decorrelates similar strings ("sfo-lax" vs "sfo-chi")
  return ((h >>> 0) % 100000) / 100000;
}

function smoothNoise(t: number, seed: number): number {
  // Sum of three decorrelated sines — cheap, smooth, deterministic in (t, seed).
  const a = Math.sin(t * 0.07 + seed * 6.2832) * 0.5;
  const b = Math.sin(t * 0.31 + seed * 12.566) * 0.3;
  const c = Math.sin(t * 1.13 + seed * 18.849) * 0.2;
  return (a + b + c) * 0.5 + 0.5;
}

function spikes(t: number, seed: number): number {
  // Sharp, rare positive spikes — most of the time returns 0.
  const n = smoothNoise(t * 1.4, seed + 0.7);
  return Math.max(0, (n - 0.86) * 7.1);
}

export function getLinkRuntime(linkId: string, t: number): LinkRuntime {
  const seed = hashSeed(linkId);
  // 0.25..0.9 typical — keeps every link visibly alive but with clear variation.
  const utilization = 0.25 + smoothNoise(t, seed) * 0.65;
  const errorRate = Math.min(1, spikes(t, seed));
  return { utilization, errorRate };
}

export function getSiteLoad(siteId: string, t: number): number {
  return 0.35 + smoothNoise(t * 0.6, hashSeed(siteId)) * 0.55;
}
