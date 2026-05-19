import { AnimatePresence, motion } from 'framer-motion';
import { IconSparkles, IconPlayerPlay, IconX } from '@tabler/icons-react';
import { useAppStore } from '@/state/app-store';
import { useState } from 'react';

export function ContextCard() {
  const demoState = useAppStore((s) => s.demoState);
  const [dismissed, setDismissed] = useState<Record<string, boolean>>({});

  const visible =
    (demoState === 'first-login' && !dismissed.briefing) ? 'briefing' :
    (demoState === 'p1-active'   && !dismissed.incident) ? 'incident' :
    null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 12, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 240, damping: 22 }}
          className="glass relative mb-2.5 rounded-lg px-4 py-4"
        >
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setDismissed((d) => ({ ...d, [visible]: true }))}
            className="absolute right-3 top-3 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <IconX size={14} />
          </button>
          <div className="mb-2.5 flex items-center gap-2.5 pr-7">
            <div className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <IconSparkles size={14} />
            </div>
            <span className="text-body font-medium text-foreground">REAP</span>
            {visible === 'incident' ? (
              <span className="ml-auto rounded-full bg-status-healthy-subtle px-2 py-px font-mono text-[10px] uppercase tracking-wider text-status-healthy">
                High confidence
              </span>
            ) : (
              <span className="ml-auto font-mono text-[11px] text-muted-foreground">Morning briefing</span>
            )}
          </div>
          {visible === 'briefing' ? (
            <div className="space-y-1.5 text-body leading-relaxed text-foreground">
              <p>Morning. Quiet overnight — one P3 auto-resolved at 02:14 via the link-flap runbook.</p>
              <p>CHI router CPU has been trending up for 8 hours, worth a glance. Two new watchlist items since Friday.</p>
              <p>Otherwise the network is healthy. <span className="text-muted-foreground">Last P1 was 6 days ago.</span></p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="border-y border-border py-2">
                <div className="text-body font-medium text-foreground">BGP session to AS7018 down</div>
                <div className="font-mono text-[11px] text-muted-foreground">CR1.LAX · 4 min ago · 12,000 users affected</div>
              </div>
              <p className="text-body leading-relaxed text-foreground">
                Likely keepalive timeout after the upstream maintenance window ended at 18:42. Session hasn't re-established. Three distribution switches downstream are isolated from external routing.
              </p>
              <button
                type="button"
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-md bg-foreground px-3.5 py-2.5 text-body font-medium text-background hover:opacity-95"
              >
                <IconPlayerPlay size={14} />
                Run BGP-Recovery runbook
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
