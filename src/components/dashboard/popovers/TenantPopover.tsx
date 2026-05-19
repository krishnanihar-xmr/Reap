import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { IconCheck, IconBuilding } from '@tabler/icons-react';
import { cn } from '@/lib/cn';

type Props = { children: React.ReactNode };

const TENANTS = [
  { id: 'acme',    name: 'Acme Networks',     devices: 237, sites: 6,  active: true  },
  { id: 'globex',  name: 'Globex Telecom',    devices: 412, sites: 11, active: false },
  { id: 'initech', name: 'Initech Holdings',  devices:  89, sites: 3,  active: false },
];

export function TenantPopover({ children }: Props) {
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="min-w-[280px]">
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
          <span className="overline text-muted-foreground">Switch tenant</span>
          <span className="font-mono text-[11px] text-muted-foreground">3 available</span>
        </div>
        <div className="py-1">
          {TENANTS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={cn(
                'flex w-full items-center gap-2.5 border-b border-border px-3.5 py-2.5 text-left last:border-b-0 hover:bg-muted',
                t.active && 'bg-muted',
              )}
            >
              {t.active ? <IconCheck size={16} className="text-status-healthy" /> : <IconBuilding size={16} className="text-muted-foreground" />}
              <div className="min-w-0 flex-1">
                <div className="text-body font-medium text-foreground">{t.name}</div>
                <div className="font-mono text-[11px] text-muted-foreground">{t.devices} devices · {t.sites} sites</div>
              </div>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
