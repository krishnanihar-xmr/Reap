import { LINKS } from '@/data/topology';
import { NetworkLink } from './NetworkLink';

export function Links() {
  return (
    <group>
      {LINKS.map((l) => (
        <NetworkLink key={`${l.from}-${l.to}`} link={l} />
      ))}
    </group>
  );
}
