import { IconSearch, IconBell, IconChevronDown, IconSparkles } from '@tabler/icons-react';
import { useLocation } from 'react-router-dom';
import { ReapLogo } from '@/components/brand/ReapLogo';
import { Heartbeat } from '@/components/brand/Heartbeat';
import { ViewToggle } from './ViewToggle';
import { TenantPopover } from './popovers/TenantPopover';
import { NotificationsPopover } from './popovers/NotificationsPopover';
import { AvatarPopover } from './popovers/AvatarPopover';
import { useAppStore } from '@/state/app-store';
import { cn } from '@/lib/cn';

export function TopBar() {
  const location = useLocation();
  const showViewToggle = location.pathname === '/';
  const briefingPinned = useAppStore((s) => s.briefingPinned);
  const setBriefingPinned = useAppStore((s) => s.setBriefingPinned);
  const setBriefingDismissed = useAppStore((s) => s.setBriefingDismissed);
  const setSearchOpen = useAppStore((s) => s.setSearchOpen);

  const toggleBriefing = () => {
    if (briefingPinned) {
      setBriefingPinned(false);
    } else {
      setBriefingPinned(true);
      setBriefingDismissed(false);
    }
  };

  return (
    <header className="fixed left-14 right-0 top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card px-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <ReapLogo variant="wordmark" className="text-[15px]" />
          <HeartbeatStats />
        </div>
        <button
          type="button"
          onClick={toggleBriefing}
          aria-pressed={briefingPinned}
          aria-label="Open morning briefing"
          title="Open morning briefing"
          className={cn(
            'flex items-center gap-1.5 rounded-md border px-2 py-1 text-caption font-medium transition-colors',
            briefingPinned
              ? 'border-primary/40 bg-primary/10 text-primary'
              : 'border-transparent text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground',
          )}
        >
          <IconSparkles size={14} />
          Briefing
        </button>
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
        <button
          type="button"
          aria-label="Search (⌘K)"
          onClick={() => setSearchOpen(true)}
          className="flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1 text-muted-foreground hover:border-border-strong hover:text-foreground"
        >
          <IconSearch size={14} />
          <span className="hidden text-caption md:inline">Search</span>
          <kbd className="hidden rounded border border-border bg-muted px-1 py-0.5 font-mono text-[9px] md:inline">⌘K</kbd>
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

/**
 * Heartbeat with a hover/focus stats card. The dot stays the always-visible signal;
 * the card surfaces REAP's current health and reasoning quality on demand.
 */
function HeartbeatStats() {
  return (
    <div className="group/hb relative">
      <button
        type="button"
        aria-label="Network status"
        className="flex h-5 items-center rounded outline-none"
      >
        <Heartbeat />
      </button>
      <div
        className={cn(
          'pointer-events-none invisible absolute left-0 top-7 z-40 w-[280px] rounded-lg border border-border bg-popover p-3 opacity-0 shadow-xl transition-opacity',
          'group-hover/hb:visible group-hover/hb:opacity-100',
          'group-focus-within/hb:visible group-focus-within/hb:opacity-100',
        )}
      >
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <span>REAP heartbeat</span>
          <span className="flex items-center gap-1.5 text-status-healthy">
            <span className="size-1.5 rounded-full bg-status-healthy" />
            healthy
          </span>
        </div>
        <Row label="Reasoning quality" value="HIGH on 71%" sub="today" />
        <Row label="Avg time to first analysis" value="2m 14s" />
        <Row label="Connector cluster" value="6 of 6 online" tone="ok" />
        <Row label="Last analysis" value="INC-4521" sub="ongoing" tone="primary" />
      </div>
    </div>
  );
}

function Row({
  label, value, sub, tone,
}: { label: string; value: string; sub?: string; tone?: 'ok' | 'primary' }) {
  const toneClass =
    tone === 'ok' ? 'text-status-healthy' :
    tone === 'primary' ? 'text-primary' :
    'text-foreground';
  return (
    <div className="flex items-baseline justify-between border-b border-border py-1.5 text-body last:border-b-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono text-[12px] font-medium">
        <span className={toneClass}>{value}</span>
        {sub && <span className="ml-1.5 text-muted-foreground">{sub}</span>}
      </span>
    </div>
  );
}
