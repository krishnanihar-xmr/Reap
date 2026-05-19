import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { useAppStore } from '@/state/app-store';
import { IconChevronDown } from '@tabler/icons-react';

type Props = { children: React.ReactNode };

export function FilterPopover({ children }: Props) {
  const region = useAppStore((s) => s.region);
  const range = useAppStore((s) => s.range);

  const Row = ({ label, value }: { label: string; value: string }) => (
    <div className="flex cursor-pointer items-center justify-between border-b border-border px-3.5 py-2.5 last:border-b-0 hover:bg-muted">
      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{label}</span>
      <span className="flex items-center gap-1.5 text-body text-foreground">
        {value} <IconChevronDown size={13} className="text-muted-foreground" />
      </span>
    </div>
  );

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="min-w-[280px]">
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
          <span className="overline text-muted-foreground">Filters</span>
          <span className="font-mono text-[11px] text-muted-foreground">persists across pages</span>
        </div>
        <div className="py-0">
          <Row label="Region" value={region} />
          <Row label="Site" value="All sites" />
          <Row label="Range" value={`Last ${range === '24h' ? '24 hours' : range}`} />
        </div>
        <div className="flex gap-2 border-t border-border px-3.5 py-2.5">
          <button type="button" className="flex-1 rounded-md bg-foreground py-1.5 text-caption font-medium text-background hover:opacity-95">
            Apply
          </button>
          <button type="button" className="flex-1 rounded-md border border-border bg-card py-1.5 text-caption font-medium text-muted-foreground hover:text-foreground">
            Reset
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
