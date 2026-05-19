import { IconSearch, IconBell, IconChevronDown } from '@tabler/icons-react';
import { useLocation } from 'react-router-dom';
import { ReapLogo } from '@/components/brand/ReapLogo';
import { Heartbeat } from '@/components/brand/Heartbeat';
import { ViewToggle } from './ViewToggle';
import { TenantPopover } from './popovers/TenantPopover';
import { NotificationsPopover } from './popovers/NotificationsPopover';
import { AvatarPopover } from './popovers/AvatarPopover';

export function TopBar() {
  const location = useLocation();
  const showViewToggle = location.pathname === '/';

  return (
    <header className="fixed left-14 right-0 top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card px-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <ReapLogo variant="wordmark" className="text-[15px]" />
          <Heartbeat />
        </div>
        <TenantPopover>
          <button
            type="button"
            className="flex items-center gap-1 rounded-md border border-transparent px-2 py-1 text-small text-muted-foreground hover:border-border hover:bg-muted"
          >
            Acme Networks <IconChevronDown size={14} className="text-muted-foreground" />
          </button>
        </TenantPopover>
        {showViewToggle && <ViewToggle />}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Search" className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
          <IconSearch size={18} />
        </button>
        <NotificationsPopover>
          <button type="button" aria-label="Notifications" className="relative rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
            <IconBell size={18} />
            <span className="absolute right-1 top-1 size-[7px] rounded-full bg-destructive ring-2 ring-card" />
          </button>
        </NotificationsPopover>
        <AvatarPopover>
          <button
            type="button"
            aria-label="Account"
            className="flex size-[30px] items-center justify-center rounded-full bg-primary text-[11px] font-medium tracking-wider text-primary-foreground font-mono hover:opacity-95"
          >
            NK
          </button>
        </AvatarPopover>
      </div>
    </header>
  );
}
