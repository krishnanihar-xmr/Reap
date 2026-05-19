import { cn } from '@/lib/cn';

type Props = { value: React.ReactNode; label?: string; size?: 'lg' | 'sm'; className?: string };

export function Metric({ value, label, size = 'lg', className }: Props) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span
        className={cn(
          'font-mono font-extrabold tracking-tight leading-tight tabular-nums',
          size === 'lg' ? 'text-metric' : 'text-metric-sm',
        )}
      >
        {value}
      </span>
      {label && <span className="overline text-muted-foreground">{label}</span>}
    </div>
  );
}
