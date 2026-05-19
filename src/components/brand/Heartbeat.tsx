import { cn } from '@/lib/cn';

type Props = { state?: 'healthy' | 'alert'; className?: string };

export function Heartbeat({ state = 'healthy', className }: Props) {
  return (
    <span
      title="Network heartbeat"
      className={cn(
        'inline-block size-[7px] rounded-full',
        state === 'healthy' ? 'bg-status-healthy' : 'bg-status-alert',
        'animate-[hb_3s_ease-in-out_infinite]',
        state === 'alert' && 'animate-[hb_1.1s_ease-in-out_infinite]',
        className,
      )}
    />
  );
}
