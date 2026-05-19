import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

type Props = { state?: 'healthy' | 'alert'; className?: string };

// EKG-style waveform path. P-Q-R-S-T-like beat in a 36×10 box.
const PATH =
  'M 0 5 L 8 5 L 10 4.4 L 11.5 5 L 13.5 5 L 14.5 1.5 L 16 8.5 L 17.5 3 L 19 5 L 21 5 L 22.5 4.2 L 24 5 L 36 5';

/**
 * Heartbeat as an EKG waveform — a sweep traces the path each beat. The faint
 * underlying line keeps the area populated between sweeps so the indicator
 * always reads as "monitor on" rather than "dot blinking".
 */
export function Heartbeat({ state = 'healthy', className }: Props) {
  const isAlert = state === 'alert';
  const stroke = isAlert ? 'var(--status-alert)' : 'var(--status-healthy)';
  const period = isAlert ? 1.1 : 2.8;
  const glow = isAlert ? 'rgba(255, 31, 92, 0.6)' : 'rgba(34, 199, 145, 0.5)';

  return (
    <svg
      width="36"
      height="10"
      viewBox="0 0 36 10"
      role="img"
      aria-label={isAlert ? 'Network heartbeat — alert' : 'Network heartbeat — healthy'}
      className={cn('overflow-visible', className)}
    >
      {/* Faint baseline that's always visible — keeps the box from looking
          empty between sweeps. */}
      <path
        d={PATH}
        stroke={stroke}
        strokeOpacity={0.18}
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Sweeping bright stroke — pathLength animates 0→1 each beat, then loops. */}
      <motion.path
        d={PATH}
        stroke={stroke}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: period, repeat: Infinity, ease: 'linear' }}
        style={{ filter: `drop-shadow(0 0 2px ${glow})` }}
      />
    </svg>
  );
}
