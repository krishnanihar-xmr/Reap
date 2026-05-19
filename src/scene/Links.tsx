import { useMemo } from 'react';
import { LINKS } from '@/data/topology';
import { useAppStore } from '@/state/app-store';
import { NetworkLink } from './NetworkLink';
import type { Link } from '@/data/topology';

export function Links() {
  const demoState = useAppStore((s) => s.demoState);

  // Same pattern Sites uses: derive a runtime list from canonical data + demo
  // state, so a single state toggle drives the whole scene atomically.
  const links: Link[] = useMemo(() => {
    if (demoState === 'p1-active') {
      // LAX is the incident site; cut its westbound peering to SFO to make
      // the broken-stream visible while LAX itself pulses crimson.
      return LINKS.map((l) =>
        (l.from === 'sfo' && l.to === 'lax') || (l.from === 'lax' && l.to === 'sfo')
          ? { ...l, status: 'failed' as const }
          : l,
      );
    }
    return LINKS;
  }, [demoState]);

  return (
    <group>
      {links.map((l) => (
        <NetworkLink key={`${l.from}-${l.to}-${l.status}`} link={l} />
      ))}
    </group>
  );
}
