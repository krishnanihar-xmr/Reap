import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { cn } from '@/lib/cn';

type Props = { children: React.ReactNode };

export function TodayPopover({ children }: Props) {
  const Stat = ({ label, value, tone }: { label: string; value: string; tone?: 'success' }) => (
    <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5 text-body last:border-b-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn('font-mono font-medium', tone === 'success' ? 'text-status-healthy' : 'text-foreground')}>{value}</span>
    </div>
  );

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="min-w-[320px]">
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
          <span className="overline text-muted-foreground">REAP today</span>
          <span className="font-mono text-[11px] text-muted-foreground">since 00:00</span>
        </div>
        <div className="py-0">
          <Stat label="Incidents analyzed" value="17" />
          <Stat label="Reached HIGH confidence" value="12 · 71%" tone="success" />
          <Stat label="Runbooks executed" value="4" />
          <Stat label="Auto-resolved · no engineer touch" value="3" tone="success" />
          <Stat label="Avg time to first analysis" value="2m 14s" />
        </div>
        <button className="block w-full border-t border-border px-3.5 py-2 text-caption text-muted-foreground hover:bg-muted hover:text-foreground">
          Open Analytics →
        </button>
      </PopoverContent>
    </Popover>
  );
}
