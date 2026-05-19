import { describe, it, expect, beforeEach } from 'vitest';
import { useSceneStore } from '../scene-store';

describe('scene-store', () => {
  beforeEach(() => {
    useSceneStore.setState({ focusedSiteId: null, cameraMode: 'ambient' });
  });

  it('defaults to ambient mode with no focused site', () => {
    const s = useSceneStore.getState();
    expect(s.focusedSiteId).toBeNull();
    expect(s.cameraMode).toBe('ambient');
  });

  it('focusing a site switches camera mode', () => {
    useSceneStore.getState().focusSite('lax');
    const s = useSceneStore.getState();
    expect(s.focusedSiteId).toBe('lax');
    expect(s.cameraMode).toBe('focused');
  });

  it('clearing the focused site returns to ambient', () => {
    useSceneStore.getState().focusSite('lax');
    useSceneStore.getState().clearFocus();
    const s = useSceneStore.getState();
    expect(s.focusedSiteId).toBeNull();
    expect(s.cameraMode).toBe('ambient');
  });
});
