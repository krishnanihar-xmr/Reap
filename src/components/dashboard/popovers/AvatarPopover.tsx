import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { IconUser, IconSettings, IconHistory, IconMoon, IconLogout } from '@tabler/icons-react';
import { cn } from '@/lib/cn';

type Props = { children: React.ReactNode };

export function AvatarPopover({ children }: Props) {
  const Row = ({ icon, label, danger }: { icon: React.ReactNode; label: string; danger?: boolean }) => (
    <button
      type="button"
      className={cn(
        'flex w-full items-center gap-2.5 border-b border-border px-3.5 py-2 text-left text-body last:border-b-0 hover:bg-muted',
        danger ? 'text-destructive [&_svg]:text-destructive' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="min-w-[260px]">
        <div className="border-b border-border p-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-full bg-primary font-mono text-[13px] font-medium text-primary-foreground">
              NK
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-body font-medium text-foreground">Naresh Kumar</div>
              <div className="font-mono text-[11px] text-muted-foreground">naresh@acme.com</div>
            </div>
          </div>
          <span className="mt-2.5 inline-block rounded-full bg-muted px-2 py-px font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
            L2 Operator
          </span>
        </div>
        <Row icon={<IconUser size={16} />}    label="Profile & preferences" />
        <Row icon={<IconSettings size={16} />} label="Settings" />
        <Row icon={<IconHistory size={16} />}  label="Audit log" />
        <Row icon={<IconMoon size={16} />}     label="Switch to dark mode" />
        <Row icon={<IconLogout size={16} />}   label="Sign out" danger />
      </PopoverContent>
    </Popover>
  );
}
