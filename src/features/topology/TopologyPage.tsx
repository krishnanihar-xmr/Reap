import { useEffect } from 'react';
import {
  IconRoute,
  IconBuildingBroadcastTower,
  IconArrowRight,
  IconPlayerPlay,
  IconX,
} from '@tabler/icons-react';
import { SceneRoot } from '@/scene/SceneRoot';
import { MapControls } from '@/components/dashboard/MapControls';
import { TimeScrubber } from '@/components/dashboard/TimeScrubber';
import { useTopologyStore } from '@/state/topology-store';
import { useSceneStore } from '@/state/scene-store';
import { SITES } from '@/data/sites';
import { cn } from '@/lib/cn';

/**
 * The Topology page reuses the dashboard's 3D scene as a second camera mode.
 * The toolbar floats on top of the world; selecting a site triggers the
 * existing focus mechanic and the neighbor bloom layer; selecting src/dst
 * sites runs a BFS path trace as an animated packet over the resolved hops.
 */
export default function TopologyPage() {
  const setActive = useTopologyStore((s) => s.setActive);
  const mode = useTopologyStore((s) => s.mode);
  const setMode = useTopologyStore((s) => s.setMode);
  const clearFocus = useSceneStore((s) => s.clearFocus);

  useEffect(() => {
    setActive(true);
    return () => {
      setActive(false);
      clearFocus();
    };
  }, [setActive, clearFocus]);

  return (
    <div className="relative h-[calc(100vh-3.5rem)] w-full overflow-hidden">
      <div className="absolute inset-0">
        <SceneRoot />
      </div>

      <div className="glass absolute left-1/2 top-4 z-20 flex -translate-x-1/2 items-center gap-3 rounded-md px-3 py-2">
        <ModeButton
          active={mode === 'site'}
          onClick={() => setMode('site')}
          icon={<IconBuildingBroadcastTower size={14} />}
          label="Site"
        />
        <ModeButton
          active={mode === 'path'}
          onClick={() => setMode('path')}
          icon={<IconRoute size={14} />}
          label="Path"
        />
        <span className="h-4 w-px bg-border-strong" />
        {mode === 'site' ? <SiteControls /> : <PathControls />}
      </div>

      <MapControls />
      <TimeScrubber />
    </div>
  );
}

function ModeButton({
  active, onClick, icon, label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors',
        active
          ? 'bg-meridian-700/40 text-meridian-200'
          : 'text-muted-foreground hover:bg-muted',
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function SiteControls() {
  const focusSite = useSceneStore((s) => s.focusSite);
  const focusedSiteId = useSceneStore((s) => s.focusedSiteId);
  const clearFocus = useSceneStore((s) => s.clearFocus);

  return (
    <div className="flex items-center gap-2 font-mono text-[11px]">
      <select
        value={focusedSiteId ?? ''}
        onChange={(e) => {
          if (e.target.value) focusSite(e.target.value);
          else clearFocus();
        }}
        className="cursor-pointer rounded border border-border bg-card px-2 py-1 text-foreground outline-none focus:border-border-strong"
      >
        <option value="">Select a site…</option>
        {SITES.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name} · {s.city}
          </option>
        ))}
      </select>
      {focusedSiteId && (
        <button
          type="button"
          onClick={clearFocus}
          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Clear focus"
        >
          <IconX size={12} />
        </button>
      )}
    </div>
  );
}

function PathControls() {
  const srcId = useTopologyStore((s) => s.pathSrcId);
  const dstId = useTopologyStore((s) => s.pathDstId);
  const setSrc = useTopologyStore((s) => s.setPathSrc);
  const setDst = useTopologyStore((s) => s.setPathDst);
  const active = useTopologyStore((s) => s.pathTraceActive);
  const start = useTopologyStore((s) => s.startTrace);
  const stop = useTopologyStore((s) => s.stopTrace);
  const canTrace = Boolean(srcId && dstId && srcId !== dstId);

  return (
    <div className="flex items-center gap-2 font-mono text-[11px]">
      <select
        value={srcId ?? ''}
        onChange={(e) => setSrc(e.target.value || null)}
        className="cursor-pointer rounded border border-border bg-card px-2 py-1 text-foreground outline-none focus:border-border-strong"
      >
        <option value="">Source</option>
        {SITES.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>
      <IconArrowRight size={12} className="text-muted-foreground" />
      <select
        value={dstId ?? ''}
        onChange={(e) => setDst(e.target.value || null)}
        className="cursor-pointer rounded border border-border bg-card px-2 py-1 text-foreground outline-none focus:border-border-strong"
      >
        <option value="">Destination</option>
        {SITES.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>
      {active ? (
        <button
          type="button"
          onClick={stop}
          className="flex items-center gap-1 rounded border border-status-warning/40 bg-status-warning/10 px-2 py-1 text-status-warning hover:bg-status-warning/15"
        >
          <IconX size={11} />
          Stop
        </button>
      ) : (
        <button
          type="button"
          disabled={!canTrace}
          onClick={start}
          className={cn(
            'flex items-center gap-1 rounded border px-2 py-1',
            canTrace
              ? 'border-meridian-500/40 bg-meridian-700/30 text-meridian-200 hover:bg-meridian-700/50'
              : 'cursor-not-allowed border-border bg-muted text-muted-foreground/50',
          )}
        >
          <IconPlayerPlay size={11} />
          Trace
        </button>
      )}
    </div>
  );
}
