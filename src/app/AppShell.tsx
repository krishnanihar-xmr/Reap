import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { TopBar } from '@/components/dashboard/TopBar';
import { SubBar } from '@/components/dashboard/SubBar';
import { Banner } from '@/components/dashboard/Banner';
import { SkipLink } from '@/components/a11y/SkipLink';
import { CommandPalette } from '@/components/dashboard/CommandPalette';
import { useAppStore } from '@/state/app-store';

export function AppShell() {
  const location = useLocation();
  const isDashboard = location.pathname === '/';
  const demoState = useAppStore((s) => s.demoState);

  const connectorDown = demoState === 'connector-down';
  const p1Active = demoState === 'p1-active';

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SkipLink />
      <Sidebar />
      <div className="ml-14">
        <div className="fixed left-14 right-0 top-0 z-30">
          <Banner
            show={connectorDown}
            tone="warning"
            message="Singapore connector unreachable since 06:22 — telemetry from 8 devices unavailable."
            actionLabel="Open Discovery"
          />
          <Banner
            show={p1Active}
            tone="alert"
            message="P1 · CR1.LAX · BGP session to AS7018 down · 12,000 users affected · 4 min ago"
            actionLabel="Open incident"
          />
        </div>
        <TopBar />
        {isDashboard && <SubBar />}
        <main className={isDashboard ? 'pt-[100px]' : 'pt-14'}>
          <Outlet />
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
