import { useMemo } from 'react';
import { SITES } from '@/data/sites';
import { useAppStore } from '@/state/app-store';
import { SiteNode } from './SiteNode';
import type { Site } from '@/data/sites';

export function Sites() {
  const demoState = useAppStore((s) => s.demoState);

  const sites: Site[] = useMemo(() => {
    return SITES.map((s) => {
      if (demoState === 'p1-active' && s.id === 'lax') return { ...s, health: 'incident' as const };
      if (demoState === 'connector-down' && s.id === 'sin') return { ...s, health: 'watch' as const };
      return s;
    });
  }, [demoState]);

  return (
    <group>
      {sites.map((s, i) => <SiteNode key={s.id} site={s} index={i} />)}
    </group>
  );
}
