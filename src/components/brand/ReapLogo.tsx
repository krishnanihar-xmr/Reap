import { cn } from '@/lib/cn';

type Props = { className?: string; variant?: 'mark' | 'wordmark' };

export function ReapLogo({ className, variant = 'wordmark' }: Props) {
  if (variant === 'mark') {
    return (
      <span
        className={cn(
          'font-mono font-semibold tracking-[0.04em] text-foreground',
          className,
        )}
      >
        R
      </span>
    );
  }
  return (
    <span
      className={cn(
        'font-mono font-semibold tracking-[0.04em] text-foreground',
        className,
      )}
    >
      REAP
    </span>
  );
}
