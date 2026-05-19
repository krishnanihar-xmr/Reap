import { create } from 'zustand';

export type CameraMode = 'ambient' | 'focused';

type SceneState = {
  focusedSiteId: string | null;
  cameraMode: CameraMode;
  focusSite: (id: string) => void;
  clearFocus: () => void;
};

export const useSceneStore = create<SceneState>((set) => ({
  focusedSiteId: null,
  cameraMode: 'ambient',
  focusSite: (id) => set({ focusedSiteId: id, cameraMode: 'focused' }),
  clearFocus: () => set({ focusedSiteId: null, cameraMode: 'ambient' }),
}));
