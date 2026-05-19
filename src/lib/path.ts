import { LINKS } from '@/data/topology';

/**
 * Plain BFS over the site graph. Mock substitute for REAP's real forwarding
 * path computation — good enough to demo the visualisation. Returns the
 * sequence of site IDs from src to dst inclusive, or null if disconnected.
 */
export function findShortestPath(srcId: string, dstId: string): string[] | null {
  if (srcId === dstId) return [srcId];

  const adj = new Map<string, string[]>();
  for (const l of LINKS) {
    if (l.status === 'failed') continue; // don't route through broken edges
    if (!adj.has(l.from)) adj.set(l.from, []);
    if (!adj.has(l.to)) adj.set(l.to, []);
    adj.get(l.from)!.push(l.to);
    adj.get(l.to)!.push(l.from);
  }

  const queue: string[] = [srcId];
  const visited = new Set<string>([srcId]);
  const parent = new Map<string, string>();

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === dstId) {
      const path = [dstId];
      let p: string | undefined = parent.get(dstId);
      while (p) {
        path.unshift(p);
        p = parent.get(p);
      }
      return path;
    }
    for (const next of adj.get(cur) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        parent.set(next, cur);
        queue.push(next);
      }
    }
  }
  return null;
}
