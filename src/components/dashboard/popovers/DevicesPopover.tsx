import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { SITES } from '@/data/sites';
import { cn } from '@/lib/cn';

type Props = { children: React.ReactNode };

export function DevicesPopover({ children }: Props) {
  const total = SITES.reduce((a, s) => a + s.devices, 0);
  const degraded = SITES.reduce((a, s) => a + s.degraded, 0);
  const up = total - degraded;

  const Stat = ({ label, value, tone }: { label: string; value: string; tone?: 'success' | 'warn' }) => (
    <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5 text-body last:border-b-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn(
        'font-mono font-medium',
        tone === 'success' ? 'text-status-healthy' : tone === 'warn' ? 'text-status-warning' : 'text-foreground',
      )}>{value}</span>
    </div>
  );

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="min-w-[300px]">
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
          <span className="overline text-muted-foreground">Inventory</span>
          <span className="font-mono text-[11px] text-muted-foreground">{total} devices</span>
        </div>
        <div className="py-0">
          <Stat label="Up & healthy" value={String(up)} tone="success" />
          <Stat label="Degraded" value={String(degraded)} tone={degraded > 0 ? 'warn' : undefined} />
          <Stat label="Down" value="0" />
        </div>
        <div className="border-b border-t border-border bg-muted px-3.5 py-1.5">
          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">By role</span>
        </div>
        <div className="py-0">
          <Stat label="Routers" value="62" />
          <Stat label="Switches" value="84" />
          <Stat label="Access points" value="71" />
          <Stat label="Firewalls" value="20" />
        </div>
        <button className="block w-full border-t border-border px-3.5 py-2 text-caption text-muted-foreground hover:bg-muted hover:text-foreground">
          View full inventory →
        </button>
      </PopoverContent>
    </Popover>
  );
}
