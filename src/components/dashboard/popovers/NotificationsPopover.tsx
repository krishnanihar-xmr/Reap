import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { NOTIFICATIONS, type Notification } from '@/data/notifications';
import { useSceneStore } from '@/state/scene-store';
import { cn } from '@/lib/cn';

const dot: Record<Notification['kind'], string> = {
  p1:    'bg-destructive',
  p4:    'bg-muted-foreground',
  watch: 'bg-status-warning',
  ok:    'bg-status-healthy',
};

type Props = { children: React.ReactNode };

export function NotificationsPopover({ children }: Props) {
  const focus = useSceneStore((s) => s.focusSite);
  const unread = NOTIFICATIONS.filter((n) => n.unread).length;
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="min-w-[360px]">
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
          <span className="overline text-muted-foreground">Notifications</span>
          <span className="font-mono text-[11px] text-muted-foreground">{unread} unread</span>
        </div>
        <div className="max-h-[360px] overflow-y-auto py-1">
          {NOTIFICATIONS.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => n.siteId && focus(n.siteId)}
              className={cn(
                'flex w-full items-center gap-2.5 border-b border-border px-3.5 py-2.5 text-left last:border-b-0 hover:bg-muted',
                n.unread && 'bg-muted/60',
              )}
            >
              <span className={cn('size-2 shrink-0 rounded-full', dot[n.kind])} />
              <div className="min-w-0 flex-1">
                <div className="text-body font-medium text-foreground">{n.title}</div>
                <div className="font-mono text-[11px] text-muted-foreground">{n.meta}</div>
              </div>
            </button>
          ))}
        </div>
        <button className="block w-full border-t border-border px-3.5 py-2 text-caption text-muted-foreground hover:bg-muted hover:text-foreground">
          Mark all as read
        </button>
      </PopoverContent>
    </Popover>
  );
}
