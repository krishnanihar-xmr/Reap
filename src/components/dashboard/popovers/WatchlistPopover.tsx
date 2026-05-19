import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { WATCHLIST } from '@/data/watchlist';
import { useSceneStore } from '@/state/scene-store';

type Props = { children: React.ReactNode };

export function WatchlistPopover({ children }: Props) {
  const focus = useSceneStore((s) => s.focusSite);
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="min-w-[340px]">
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
          <span className="overline text-muted-foreground">Watchlist</span>
          <span className="font-mono text-[11px] text-muted-foreground">{WATCHLIST.length} signals trending</span>
        </div>
        <div className="max-h-[360px] overflow-y-auto py-1">
          {WATCHLIST.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => focus(w.siteId)}
              className="flex w-full items-center gap-2.5 border-b border-border px-3.5 py-2.5 text-left last:border-b-0 hover:bg-muted"
            >
              <span className="size-2 shrink-0 rounded-full bg-status-warning" />
              <div className="min-w-0 flex-1">
                <div className="text-body font-medium text-foreground">{w.title}</div>
                <div className="font-mono text-[11px] text-muted-foreground">{w.meta}</div>
              </div>
            </button>
          ))}
        </div>
        <button className="block w-full border-t border-border px-3.5 py-2 text-caption text-muted-foreground hover:bg-muted hover:text-foreground">
          Open Watchlist →
        </button>
      </PopoverContent>
    </Popover>
  );
}
