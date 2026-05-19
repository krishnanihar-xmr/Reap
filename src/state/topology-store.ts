import { create } from 'zustand';

export type TopologyMode = 'site' | 'path';

type TopologyState = {
  /** True while the dedicated Topology page is mounted. Scene primitives (neighbor
   *  bloom, path trace) gate on this so they don't leak onto the dashboard. */
  active: boolean;
  mode: TopologyMode;

  pathSrcId: string | null;
  pathDstId: string | null;
  pathTraceActive: boolean;

  setActive: (a: boolean) => void;
  setMode: (m: TopologyMode) => void;
  setPathSrc: (id: string | null) => void;
  setPathDst: (id: string | null) => void;
  startTrace: () => void;
  stopTrace: () => void;
};

export const useTopologyStore = create<TopologyState>((set) => ({
  active: false,
  mode: 'site',
  pathSrcId: null,
  pathDstId: null,
  pathTraceActive: false,

  setActive: (active) => set({ active }),
  // Switching mode clears any in-flight trace so the toolbar state stays honest.
  setMode: (mode) => set({ mode, pathTraceActive: false }),
  setPathSrc: (pathSrcId) => set({ pathSrcId }),
  setPathDst: (pathDstId) => set({ pathDstId }),
  startTrace: () => set({ pathTraceActive: true }),
  stopTrace: () => set({ pathTraceActive: false }),
}));
