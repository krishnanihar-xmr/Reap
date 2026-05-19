import { SITES } from '@/data/sites';
import { useSceneStore } from '@/state/scene-store';
import { useAppStore } from '@/state/app-store';
import { latLonToPlane, PLANE_WIDTH, PLANE_DEPTH } from '@/lib/geo';
import { LINKS } from '@/data/topology';

export function FallbackMap() {
  const focus = useSceneStore((s) => s.focusSite);
  const demoState = useAppStore((s) => s.demoState);

  const toScreen = (lat: number, lon: number) => {
    const [x, , z] = latLonToPlane(lat, lon);
    return {
      cx: ((x + PLANE_WIDTH / 2) / PLANE_WIDTH) * 1200,
      cy: ((z + PLANE_DEPTH / 2) / PLANE_DEPTH) * 600,
    };
  };

  return (
    <svg viewBox="0 0 1200 600" className="h-full w-full bg-meridian-1000">
      {LINKS.map((l) => {
        const a = SITES.find((s) => s.id === l.from)!;
        const b = SITES.find((s) => s.id === l.to)!;
        const pa = toScreen(a.lat, a.lon);
        const pb = toScreen(b.lat, b.lon);
        return (
          <line
            key={`${l.from}-${l.to}`}
            x1={pa.cx} y1={pa.cy} x2={pb.cx} y2={pb.cy}
            stroke="var(--color-meridian-700)" strokeWidth="1.5"
          />
        );
      })}
      {SITES.map((s) => {
        const p = toScreen(s.lat, s.lon);
        const health =
          demoState === 'p1-active' && s.id === 'lax' ? 'incident' : s.health;
        const fill =
          health === 'incident' ? 'var(--color-status-alert-subtle)' :
          health === 'watch'    ? 'var(--color-status-warning-subtle)' :
                                  'var(--color-meridian-900)';
        const stroke =
          health === 'incident' ? 'var(--color-status-alert)' :
          health === 'watch'    ? 'var(--color-status-warning)' :
                                  'var(--color-border-strong)';
        return (
          <g key={s.id} onClick={() => focus(s.id)} className="cursor-pointer">
            <circle cx={p.cx} cy={p.cy} r="22" fill={fill} stroke={stroke} strokeWidth="1.5" />
            <text x={p.cx} y={p.cy + 48} textAnchor="middle" className="fill-foreground font-mono text-[12px] font-medium">{s.name}</text>
            <text x={p.cx} y={p.cy + 63} textAnchor="middle" className="fill-muted-foreground font-mono text-[9px]">{s.devices} devices</text>
          </g>
        );
      })}
    </svg>
  );
}
