import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../app-store';

describe('app-store', () => {
  beforeEach(() => {
    useAppStore.setState(useAppStore.getInitialState());
  });

  it('defaults to operations view and ops demo state', () => {
    const state = useAppStore.getState();
    expect(state.view).toBe('operations');
    expect(state.demoState).toBe('ops');
    expect(state.tenant).toBe('Acme Networks');
  });

  it('switches view', () => {
    useAppStore.getState().setView('analytics');
    expect(useAppStore.getState().view).toBe('analytics');
  });

  it('switches demo state', () => {
    useAppStore.getState().setDemoState('p1-active');
    expect(useAppStore.getState().demoState).toBe('p1-active');
  });
});
