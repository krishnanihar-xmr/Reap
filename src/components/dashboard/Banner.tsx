import { AnimatePresence, motion } from 'framer-motion';
import { IconAlertOctagon, IconAlertTriangle, IconArrowRight } from '@tabler/icons-react';
import { cn } from '@/lib/cn';

type Tone = 'warning' | 'alert';
type Props = {
  show: boolean;
  tone: Tone;
  message: string;
  actionLabel: string;
  onAction?: () => void;
};

export function Banner({ show, tone, message, actionLabel, onAction }: Props) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ y: -44, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -44, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 240, damping: 26 }}
          className={cn(
            'flex h-11 items-center gap-2 border-b px-6 text-small font-medium',
            tone === 'alert'
              ? 'border-destructive/40 bg-destructive/15 text-destructive-foreground'
              : 'border-status-warning-subtle bg-status-warning-subtle text-status-warning',
          )}
        >
          {tone === 'alert' ? <IconAlertOctagon size={18} /> : <IconAlertTriangle size={18} />}
          <span>{message}</span>
          <button
            type="button"
            onClick={onAction}
            className="ml-auto inline-flex items-center gap-1 rounded-md bg-black/10 px-3 py-1 text-caption hover:bg-black/20"
          >
            {actionLabel}
            <IconArrowRight size={12} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
