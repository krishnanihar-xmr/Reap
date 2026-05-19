import { Popover, PopoverContent, PopoverAnchor } from '@/components/ui/popover';
import { useSceneStore } from '@/state/scene-store';
import { SITE_BY_ID } from '@/data/sites';
import { StatusPill } from '@/components/brand/StatusPill';
import { IconX } from '@tabler/icons-react';
import { cn } from '@/lib/cn';

export function SitePopover() {
  const focusedId = useSceneStore((s) => s.focusedSiteId);
  const clear = useSceneStore((s) => s.clearFocus);

  if (!focusedId) return null;
  const s = SITE_BY_ID[focusedId];
  if (!s) return null;

  const tone =
    s.health === 'incident' ? 'alert' :
    s.health === 'watch'    ? 'watch' :
                              'healthy';

  return (
    <Popover open onOpenChange={(o) => { if (!o) clear(); }}>
      <PopoverAnchor className="fixed left-1/2 top-1/2 z-10 size-px -translate-x-1/2 -translate-y-1/2" />
      <PopoverContent side="bottom" sideOffset={120} className="min-w-[280px]">
        <div className="relative border-b border-border px-3.5 py-3 pr-9">
          <button
            type="button"
            aria-label="Close"
            onClick={clear}
            className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <IconX size={14} />
          </button>
          <div className="flex items-center gap-2 text-body font-medium">
            {s.name}
            <StatusPill tone={tone}>
              {s.health === 'incident' ? 'Incident' : s.health === 'watch' ? 'Watching' : 'Healthy'}
            </StatusPill>
          </div>
          <div className="font-mono text-[11px] text-muted-foreground">{s.city} · {s.devices} devices</div>
        </div>
        <div className="py-1">
          <Stat label="Devices up"      value={`${s.up} of ${s.devices}`} />
          {s.degraded > 0 && <Stat label="Degraded" value={String(s.degraded)} tone="warn" />}
          <Stat label="Active incidents" value={s.health === 'incident' ? '1' : '0'} tone={s.health === 'incident' ? 'danger' : undefined} />
          <Stat label="Watching"         value={String(s.watching)} tone={s.watching > 0 ? 'warn' : undefined} />
          <Stat label="Last event"       value={s.lastEvent} mono />
        </div>
        <button className="block w-full border-t border-border px-3.5 py-2 text-caption text-muted-foreground hover:bg-muted hover:text-foreground">
          Open topology →
        </button>
      </PopoverContent>
    </Popover>
  );
}

function Stat({
  label, value, tone, mono,
}: { label: string; value: string; tone?: 'danger' | 'warn'; mono?: boolean }) {
  const toneClass = tone === 'danger' ? 'text-destructive' : tone === 'warn' ? 'text-status-warning' : 'text-foreground';
  return (
    <div className={cn('flex items-center justify-between border-b border-border px-3.5 py-2.5 text-body last:border-b-0')}>
      <span className="text-muted-foreground">{label}</span>
      <span className={cn('font-mono font-medium', toneClass, mono ? 'text-[12px]' : '')}>{value}</span>
    </div>
  );
}
