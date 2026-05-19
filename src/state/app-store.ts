import { create } from 'zustand';

export type View = 'operations' | 'analytics';
export type DemoState = 'first-login' | 'ops' | 'p1-active' | 'connector-down';

type AppState = {
  tenant: string;
  view: View;
  demoState: DemoState;
  region: string;
  range: string;

  setTenant: (t: string) => void;
  setView: (v: View) => void;
  setDemoState: (d: DemoState) => void;
  setRegion: (r: string) => void;
  setRange: (r: string) => void;
};

const initialState = {
  tenant: 'Acme Networks',
  view: 'operations' as View,
  demoState: 'ops' as DemoState,
  region: 'All regions',
  range: '24h',
};

export const useAppStore = create<AppState>((set) => ({
  ...initialState,
  setTenant: (tenant) => set({ tenant }),
  setView: (view) => set({ view }),
  setDemoState: (demoState) => set({ demoState }),
  setRegion: (region) => set({ region }),
  setRange: (range) => set({ range }),
}));

(useAppStore as unknown as { getInitialState: () => typeof initialState }).getInitialState = () => ({ ...initialState });
