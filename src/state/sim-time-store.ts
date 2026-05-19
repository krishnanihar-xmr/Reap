import { create } from 'zustand';

export type SimTimeMode = 'live' | 'scrubbed';

// Time-travel range — the scrubber covers the last 24h, matching the brief's
// "show me topology as of yesterday at 2pm" requirement (Topology, Feature 6).
export const SIM_RANGE_SEC = 24 * 3600;
export const SIM_STEP_SEC = 30 * 60; // keyboard step: 30 minutes

type SimTimeState = {
  mode: SimTimeMode;
  /** Offset in seconds from "now." Always 0 in live mode; negative when scrubbed back. */
  offsetSec: number;

  scrub: (s: number) => void;
  step: (deltaSec: number) => void;
  goLive: () => void;
};

export const useSimTimeStore = create<SimTimeState>((set, get) => ({
  mode: 'live',
  offsetSec: 0,
  scrub: (s) => {
    const clamped = Math.max(-SIM_RANGE_SEC, Math.min(0, s));
    // Snap to "live" when within a minute of now — keeps the scrubber's mode
    // honest (no "scrubbed: 0m ago" half-state).
    if (Math.abs(clamped) < 60) {
      set({ mode: 'live', offsetSec: 0 });
    } else {
      set({ mode: 'scrubbed', offsetSec: clamped });
    }
  },
  step: (delta) => {
    get().scrub(get().offsetSec + delta);
  },
  goLive: () => set({ mode: 'live', offsetSec: 0 }),
}));

/** Sim-time helper for r3f useFrame: realElapsed → simulated elapsed seconds. */
export function getSimSeconds(realElapsed: number): number {
  return realElapsed + useSimTimeStore.getState().offsetSec;
}

/** Wall-clock simulated Date — for things like the day/night terminator. */
export function getSimDate(): Date {
  return new Date(Date.now() + useSimTimeStore.getState().offsetSec * 1000);
}
