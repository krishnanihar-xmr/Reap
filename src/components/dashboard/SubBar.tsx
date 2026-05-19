import { forwardRef } from 'react';
import { IconFilter, IconChevronDown, IconEye } from '@tabler/icons-react';
import { useCountByPriority } from '@/state/incidents-store';
import { useAppStore } from '@/state/app-store';
import { WATCHLIST } from '@/data/watchlist';
import { SITES } from '@/data/sites';
import { cn } from '@/lib/cn';
import { CountPopover } from './popovers/CountPopover';
import { WatchlistPopover } from './popovers/WatchlistPopover';
import { DevicesPopover } from './popovers/DevicesPopover';
import { FilterPopover } from './popovers/FilterPopover';
import { TodayPopover } from './popovers/TodayPopover';

export function SubBar() {
  const counts = useCountByPriority();
  const region = useAppStore((s) => s.region);
  const range = useAppStore((s) => s.range);

  const degraded = SITES.reduce((acc, s) => acc + s.degraded, 0);
  const watching = WATCHLIST.length;
  const totalDevices = SITES.reduce((a, s) => a + s.devices, 0);

  const tone = {
    P1: counts.P1 > 0 ? 'text-destructive' : 'text-muted-foreground',
    P2: counts.P2 > 0 ? 'text-status-warning' : 'text-muted-foreground',
  };

  return (
    <div className="fixed left-14 right-0 top-14 z-20 flex h-11 items-center justify-between border-b border-border bg-card px-6">
      <div className="flex items-center gap-5">
        <CountPopover priority="P1">
          <CountTrigger label="P1" value={counts.P1} valueClassName={cn(tone.P1, 'text-[14px]')} />
        </CountPopover>
        <CountPopover priority="P2">
          <CountTrigger label="P2" value={counts.P2} valueClassName={cn(tone.P2, 'text-[14px]')} />
        </CountPopover>
        <CountPopover priority="P3">
          <CountTrigger label="P3" value={counts.P3} valueClassName="text-muted-foreground text-[12px]" labelSize="9px" />
        </CountPopover>
        <CountPopover priority="P4">
          <CountTrigger label="P4" value={counts.P4} valueClassName="text-muted-foreground text-[12px]" labelSize="9px" />
        </CountPopover>
        <Divider />
        <WatchlistPopover>
          <CountTrigger
            label="Watching"
            value={watching}
            valueClassName="text-status-warning"
            icon={<IconEye size={13} className="text-status-warning" />}
          />
        </WatchlistPopover>
        <Divider />
        <DevicesPopover>
          <CountTrigger
            label="Devices"
            value={totalDevices}
            valueClassName="text-foreground"
            suffix={<span className="font-mono text-[11px] text-muted-foreground">· {degraded} degraded</span>}
          />
        </DevicesPopover>
      </div>
      <div className="flex items-center gap-3.5">
        <FilterPopover>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:border-border-strong"
          >
            <IconFilter size={13} className="text-muted-foreground" />
            <span>{region} · {range}</span>
            <IconChevronDown size={13} className="text-muted-foreground" />
          </button>
        </FilterPopover>
        <TodayPopover>
          <TodayBadgeTrigger />
        </TodayPopover>
      </div>
    </div>
  );
}

type CountTriggerProps = {
  label: string;
  value: number;
  valueClassName?: string;
  labelSize?: string;
  icon?: React.ReactNode;
  suffix?: React.ReactNode;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;

const CountTrigger = forwardRef<HTMLButtonElement, CountTriggerProps>(function CountTrigger(
  { label, value, valueClassName, labelSize, icon, suffix, className, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      {...rest}
      className={cn(
        '-mx-2 -my-1 flex items-baseline gap-1.5 rounded-md px-2 py-1 hover:bg-muted',
        className,
      )}
    >
      {icon}
      <span
        className="font-mono font-medium uppercase tracking-[0.1em] text-muted-foreground"
        style={{ fontSize: labelSize ?? '10px' }}
      >
        {label}
      </span>
      <span className={cn('font-mono font-medium', valueClassName)}>{value}</span>
      {suffix}
    </button>
  );
});

function Divider() {
  return <span className="h-3.5 w-px bg-border-strong" />;
}

const TodayBadgeTrigger = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  function TodayBadgeTrigger({ className, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        {...rest}
        className={cn(
          '-mx-2 -my-1 flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-muted-foreground hover:bg-muted',
          className,
        )}
      >
        <span className="overline text-muted-foreground">Today</span>
        <strong className="font-medium text-foreground">17</strong> analyzed
        <span className="text-border-strong">·</span>
        <span className="text-status-healthy"><strong className="font-medium">12</strong> HIGH</span>
        <span className="text-border-strong">·</span>
        <strong className="font-medium text-foreground">4</strong> runbooks
      </button>
    );
  },
);
