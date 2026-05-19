import { create } from 'zustand';

export type View = 'operations' | 'analytics';
export type DemoState = 'first-login' | 'ops' | 'p1-active' | 'connector-down';

type AppState = {
  tenant: string;
  view: View;
  demoState: DemoState;
  region: string;
  range: string;

  // Briefing / incident context-card visibility. Pinning lets the user re-open the
  // briefing card outside its native first-login state.
  briefingPinned: boolean;
  briefingDismissed: boolean;
  incidentDismissed: boolean;

  // Command palette (Cmd+K)
  searchOpen: boolean;

  setTenant: (t: string) => void;
  setView: (v: View) => void;
  setDemoState: (d: DemoState) => void;
  setRegion: (r: string) => void;
  setRange: (r: string) => void;

  setBriefingPinned: (v: boolean) => void;
  setBriefingDismissed: (v: boolean) => void;
  setIncidentDismissed: (v: boolean) => void;
  setSearchOpen: (v: boolean) => void;
};

const initialState = {
  tenant: 'Acme Networks',
  view: 'operations' as View,
  demoState: 'ops' as DemoState,
  region: 'All regions',
  range: '24h',
  briefingPinned: false,
  briefingDismissed: false,
  incidentDismissed: false,
  searchOpen: false,
};

export const useAppStore = create<AppState>((set) => ({
  ...initialState,
  setTenant: (tenant) => set({ tenant }),
  setView: (view) => set({ view }),
  // Reset dismissal + pin flags when the demo state changes so each scenario plays fresh.
  setDemoState: (demoState) => set({
    demoState,
    briefingDismissed: false,
    incidentDismissed: false,
    briefingPinned: false,
  }),
  setRegion: (region) => set({ region }),
  setRange: (range) => set({ range }),
  setBriefingPinned: (briefingPinned) => set({ briefingPinned }),
  setBriefingDismissed: (briefingDismissed) => set({ briefingDismissed }),
  setIncidentDismissed: (incidentDismissed) => set({ incidentDismissed }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
}));
