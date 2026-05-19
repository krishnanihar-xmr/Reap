import { IconFilter, IconChevronDown, IconEye } from '@tabler/icons-react';
import { useCountByPriority } from '@/state/incidents-store';
import { useAppStore } from '@/state/app-store';
import { WATCHLIST } from '@/data/watchlist';
import { SITES } from '@/data/sites';
import { cn } from '@/lib/cn';

export function SubBar() {
  const counts = useCountByPriority();
  const region = useAppStore((s) => s.region);
  const range = useAppStore((s) => s.range);

  const degraded = SITES.reduce((acc, s) => acc + s.degraded, 0);
  const watching = WATCHLIST.length;

  const tone = {
    P1: counts.P1 > 0 ? 'text-destructive' : 'text-muted-foreground',
    P2: counts.P2 > 0 ? 'text-status-warning' : 'text-muted-foreground',
  };

  return (
    <div className="fixed left-14 right-0 top-14 z-20 flex h-11 items-center justify-between border-b border-border bg-card px-6">
      <div className="flex items-center gap-5">
        <Count label="P1" value={counts.P1} className={cn(tone.P1, 'text-[14px]')} />
        <Count label="P2" value={counts.P2} className={cn(tone.P2, 'text-[14px]')} />
        <Count label="P3" value={counts.P3} className="text-muted-foreground text-[12px]" labelSize="9px" />
        <Count label="P4" value={counts.P4} className="text-muted-foreground text-[12px]" labelSize="9px" />
        <Divider />
        <Count
          label="Watching"
          value={watching}
          className="text-status-warning"
          icon={<IconEye size={13} className="text-status-warning" />}
        />
        <Divider />
        <Count
          label="Devices"
          value={SITES.reduce((a, s) => a + s.devices, 0)}
          className="text-foreground"
          suffix={<span className="font-mono text-[11px] text-muted-foreground">· {degraded} degraded</span>}
        />
      </div>
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:border-border-strong"
        >
          <IconFilter size={13} className="text-muted-foreground" />
          <span>{region} · {range}</span>
          <IconChevronDown size={13} className="text-muted-foreground" />
        </button>
        <TodayBadge />
      </div>
    </div>
  );
}

function Count({
  label, value, className, labelSize, icon, suffix,
}: {
  label: string; value: number; className?: string;
  labelSize?: string; icon?: React.ReactNode; suffix?: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline gap-1.5">
      {icon}
      <span
        className="font-mono font-medium uppercase tracking-[0.1em] text-muted-foreground"
        style={{ fontSize: labelSize ?? '10px' }}
      >
        {label}
      </span>
      <span className={cn('font-mono font-medium', className)}>{value}</span>
      {suffix}
    </div>
  );
}

function Divider() {
  return <span className="h-3.5 w-px bg-border-strong" />;
}

function TodayBadge() {
  return (
    <div className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
      <span className="overline text-muted-foreground">Today</span>
      <strong className="font-medium text-foreground">17</strong> analyzed
      <span className="text-border-strong">·</span>
      <span className="text-status-healthy"><strong className="font-medium">12</strong> HIGH</span>
      <span className="text-border-strong">·</span>
      <strong className="font-medium text-foreground">4</strong> runbooks
    </div>
  );
}
