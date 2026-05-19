import { useMemo } from 'react';
import { INCIDENTS, type Incident, type Priority } from '@/data/incidents';
import { useAppStore } from './app-store';

export function useIncidents(): Incident[] {
  const demoState = useAppStore((s) => s.demoState);
  return useMemo(() => {
    if (demoState === 'p1-active') return INCIDENTS;
    return INCIDENTS.filter((i) => i.priority !== 'P1');
  }, [demoState]);
}

export function useCountByPriority(): Record<Priority, number> {
  const incidents = useIncidents();
  return useMemo(() => {
    const counts: Record<Priority, number> = { P1: 0, P2: 0, P3: 0, P4: 0 };
    for (const i of incidents) counts[i.priority] += 1;
    return counts;
  }, [incidents]);
}

export function useMyOpenIncidents(): Incident[] {
  const incidents = useIncidents();
  return useMemo(() => incidents.filter((i) => i.owner === 'NK'), [incidents]);
}
