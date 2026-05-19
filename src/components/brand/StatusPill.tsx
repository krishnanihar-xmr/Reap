import { cn } from '@/lib/cn';

type Tone = 'healthy' | 'watch' | 'alert' | 'neutral';
type Props = { tone?: Tone; children: React.ReactNode; className?: string };

const styles: Record<Tone, string> = {
  healthy: 'bg-status-healthy-subtle text-status-healthy',
  watch:   'bg-status-warning-subtle text-status-warning',
  alert:   'bg-status-alert-subtle text-status-alert',
  neutral: 'bg-muted text-muted-foreground',
};

export function StatusPill({ tone = 'neutral', children, className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-[2px] font-mono text-[10px] font-medium uppercase tracking-[0.1em]',
        styles[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
