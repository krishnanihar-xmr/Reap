import { IconClipboardList } from '@tabler/icons-react';
import { useMyOpenIncidents } from '@/state/incidents-store';
import { QueuePopover } from './popovers/QueuePopover';

export function QueuePill() {
  const mine = useMyOpenIncidents();
  const unread = mine.filter((i) => i.unread).length;
  return (
    <QueuePopover>
      <button
        type="button"
        className="glass absolute right-6 top-5 z-10 inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-caption text-muted-foreground hover:text-foreground"
      >
        <IconClipboardList size={14} />
        <span>Your queue</span>
        <span className="font-mono font-medium text-foreground">{mine.length}</span>
        {unread > 0 && (
          <span className="rounded-full bg-destructive px-1.5 py-px font-mono text-[10px] text-white">{unread}</span>
        )}
      </button>
    </QueuePopover>
  );
}
