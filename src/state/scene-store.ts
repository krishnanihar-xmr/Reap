import { create } from 'zustand';

export type CameraMode = 'ambient' | 'focused';

/**
 * Drill level on the dashboard's single 3D scene.
 *  - 'global' : standard view. Globe-altitude camera or the 3/4 focused-site zoom.
 *  - 'site'   : drilled into the focused site. World recedes, neighbor cluster
 *               and inter-device topology become the universe. Only meaningful
 *               when focusedSiteId is set.
 */
export type DrillLevel = 'global' | 'site';

type SceneState = {
  focusedSiteId: string | null;
  cameraMode: CameraMode;
  drillLevel: DrillLevel;

  focusSite: (id: string) => void;
  clearFocus: () => void;
  setDrillLevel: (level: DrillLevel) => void;
};

export const useSceneStore = create<SceneState>((set) => ({
  focusedSiteId: null,
  cameraMode: 'ambient',
  drillLevel: 'global',
  // Re-focusing on a different site should always reset to global drill — we
  // never want to land "already drilled into" a site the user just picked.
  focusSite: (id) => set({ focusedSiteId: id, cameraMode: 'focused', drillLevel: 'global' }),
  clearFocus: () => set({ focusedSiteId: null, cameraMode: 'ambient', drillLevel: 'global' }),
  setDrillLevel: (drillLevel) => set({ drillLevel }),
}));
