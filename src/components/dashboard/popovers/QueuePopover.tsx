import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { useMyOpenIncidents } from '@/state/incidents-store';
import { useSceneStore } from '@/state/scene-store';
import { relativeTime, type Priority } from '@/data/incidents';
import { cn } from '@/lib/cn';

const dot: Record<Priority, string> = {
  P1: 'bg-destructive', P2: 'bg-status-warning', P3: 'bg-amber-500', P4: 'bg-muted-foreground',
};

type Props = { children: React.ReactNode };

export function QueuePopover({ children }: Props) {
  const mine = useMyOpenIncidents();
  const unread = mine.filter((i) => i.unread).length;
  const focus = useSceneStore((s) => s.focusSite);

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="min-w-[340px]">
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
          <span className="overline text-muted-foreground">Your queue</span>
          <span className="font-mono text-[11px] text-muted-foreground">{mine.length} incidents · {unread} unread</span>
        </div>
        <div className="max-h-[360px] overflow-y-auto py-1">
          {mine.map((i) => (
            <button
              key={i.id}
              type="button"
              onClick={() => focus(i.siteId)}
              className="flex w-full items-center gap-2.5 border-b border-border px-3.5 py-2.5 text-left last:border-b-0 hover:bg-muted"
            >
              <span className={cn('size-2 shrink-0 rounded-full', dot[i.priority])} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 text-body font-medium text-foreground">
                  <span className="truncate">{i.title} · {i.device}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">{i.id}</span>
                </div>
                <div className="font-mono text-[11px] text-muted-foreground">
                  {i.priority} · {relativeTime(i.ageMinutes)}{i.meta ? ` · ${i.meta}` : ''}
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
        <button className="block w-full border-t border-border px-3.5 py-2 text-caption text-muted-foreground hover:bg-muted hover:text-foreground">
          View all incidents →
        </button>
      </PopoverContent>
    </Popover>
  );
}
