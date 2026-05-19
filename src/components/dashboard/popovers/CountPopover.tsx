import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { useIncidents } from '@/state/incidents-store';
import { useSceneStore } from '@/state/scene-store';
import { relativeTime, type Priority } from '@/data/incidents';
import { IconCheck } from '@tabler/icons-react';
import { cn } from '@/lib/cn';

type Props = { priority: Priority; children: React.ReactNode };

const titles: Record<Priority, string> = {
  P1: 'P1 incidents', P2: 'P2 incidents', P3: 'P3 incidents', P4: 'P4 incidents',
};

const dot: Record<Priority, string> = {
  P1: 'bg-destructive', P2: 'bg-status-warning', P3: 'bg-amber-500', P4: 'bg-muted-foreground',
};

export function CountPopover({ priority, children }: Props) {
  const incidents = useIncidents().filter((i) => i.priority === priority);
  const focus = useSceneStore((s) => s.focusSite);

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent>
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
          <span className="overline text-muted-foreground">{titles[priority]}</span>
          <span className="font-mono text-[11px] text-muted-foreground">{incidents.length} active</span>
        </div>
        {incidents.length === 0 ? (
          <div className="p-5 text-center">
            <span className="mx-auto mb-2.5 flex size-9 items-center justify-center rounded-full bg-status-healthy-subtle text-status-healthy">
              <IconCheck size={18} />
            </span>
            <p className="text-body text-foreground">No {priority} incidents right now</p>
            {priority === 'P1' && (
              <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
                Last P1: INC-4498 · 6 days ago<br />
                Resolved in 8m by BGP-Recovery
              </p>
            )}
          </div>
        ) : (
          <div className="max-h-[360px] overflow-y-auto py-1">
            {incidents.map((i) => (
              <button
                key={i.id}
                type="button"
                onClick={() => focus(i.siteId)}
                className="flex w-full items-center gap-2.5 border-b border-border px-3.5 py-2.5 text-left last:border-b-0 hover:bg-muted"
              >
                <span className={cn('size-2 shrink-0 rounded-full', dot[priority])} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-body font-medium text-foreground">
                    <span className="truncate">{i.title} · {i.device}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">{i.id}</span>
                  </div>
                  <div className="font-mono text-[11px] text-muted-foreground">
                    {priority} · {relativeTime(i.ageMinutes)}{i.meta ? ` · ${i.meta}` : ''}
                  </div>
                </div>
                {i.unread && (
                  <span className="rounded-full bg-destructive px-1.5 py-px font-mono text-[9px] uppercase tracking-wider text-white">
                    new
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
        <button className="block w-full border-t border-border px-3.5 py-2 text-caption text-muted-foreground hover:bg-muted hover:text-foreground">
          View all incidents →
        </button>
      </PopoverContent>
    </Popover>
  );
}
