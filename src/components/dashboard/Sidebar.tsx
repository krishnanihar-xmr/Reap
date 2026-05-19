import { NavLink } from 'react-router-dom';
import {
  IconLayoutDashboard,
  IconAlertOctagon,
  IconEye,
  IconNetwork,
  IconChartLine,
  IconListCheck,
  IconReportAnalytics,
  IconRadar2,
  IconSettings,
} from '@tabler/icons-react';
import { ReapLogo } from '@/components/brand/ReapLogo';
import { cn } from '@/lib/cn';

const NAV = [
  { to: '/',           label: 'Dashboard',  icon: IconLayoutDashboard },
  { to: '/incidents',  label: 'Incidents',  icon: IconAlertOctagon },
  { to: '/watchlist',  label: 'Watchlist',  icon: IconEye },
  { to: '/topology',   label: 'Topology',   icon: IconNetwork },
  { to: '/telemetry',  label: 'Telemetry',  icon: IconChartLine },
  { to: '/runbooks',   label: 'Runbooks',   icon: IconListCheck },
  { to: '/reports',    label: 'Reports',    icon: IconReportAnalytics },
  { to: '/discovery',  label: 'Discovery',  icon: IconRadar2 },
  { to: '/admin',      label: 'Admin',      icon: IconSettings },
] as const;

export function Sidebar() {
  return (
    <aside
      className={cn(
        'group/sidebar fixed left-0 top-0 z-40 h-screen w-14 hover:w-[200px] focus-within:w-[200px]',
        'transition-[width] duration-200 ease-out',
        'border-r border-border bg-card',
        'flex flex-col',
      )}
    >
      <div className="flex h-14 items-center justify-center group-hover/sidebar:justify-start group-hover/sidebar:px-4 group-focus-within/sidebar:justify-start group-focus-within/sidebar:px-4">
        <ReapLogo variant="mark" className="text-[18px] group-hover/sidebar:hidden group-focus-within/sidebar:hidden" />
        <ReapLogo variant="wordmark" className="hidden text-[15px] group-hover/sidebar:inline group-focus-within/sidebar:inline" />
      </div>
      <nav className="flex flex-col gap-1 px-1.5 py-2">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'group/item relative flex h-10 items-center gap-3 rounded-md px-3 text-muted-foreground',
                'hover:bg-accent hover:text-accent-foreground',
                isActive && 'bg-accent text-accent-foreground',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden
                    className="absolute -left-1.5 top-1/2 h-5 -translate-y-1/2 w-0.5 rounded-r bg-primary"
                  />
                )}
                <Icon size={18} className="shrink-0" />
                <span className="hidden whitespace-nowrap text-label font-medium group-hover/sidebar:inline group-focus-within/sidebar:inline">
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
