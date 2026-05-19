import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconBrain, IconPlayerPlay, IconCheck, IconActivity, IconRefresh, IconAlertCircle,
  IconChevronDown, IconChevronUp,
} from '@tabler/icons-react';
import { useAppStore, type DemoState } from '@/state/app-store';
import { useSceneStore } from '@/state/scene-store';
import { cn } from '@/lib/cn';

type EventKind = 'polling' | 'streaming' | 'reasoning' | 'executing' | 'alert' | 'closed';

type StoryEvent = {
  id: string;
  kind: EventKind;
  title: string;
  meta: string;
  siteId?: string;
};

type Story = {
  /** Time between successive events arriving in the rail. */
  pacingMs: number;
  /** How long to hold the final state before fading and restarting. */
  holdMs: number;
  events: StoryEvent[];
};

const STORIES: Record<DemoState, Story> = {
  ops: {
    pacingMs: 2200,
    holdMs: 3500,
    events: [
      { id: 'o1', kind: 'polling',   title: 'Polling cycle started',     meta: '237 devices · 60s window' },
      { id: 'o2', kind: 'streaming', title: 'Telemetry stream active',   meta: '1,847 events/s · gNMI + SNMP traps' },
      { id: 'o3', kind: 'reasoning', title: 'Scanning watchlist',        meta: '4 signals · auto-classifying' },
      { id: 'o4', kind: 'alert',     title: 'CHI · CPU baseline shift',  meta: '+22% week-over-week · logged', siteId: 'chi' },
      { id: 'o5', kind: 'closed',    title: 'Polling cycle complete',    meta: '237 of 237 reachable · 0 drift' },
      { id: 'o6', kind: 'reasoning', title: 'Reasoning quality update',  meta: "HIGH on 71% of today's incidents" },
      { id: 'o7', kind: 'closed',    title: 'Posture scan complete',     meta: '12 findings · golden config check' },
    ],
  },
  'first-login': {
    pacingMs: 1800,
    holdMs: 4000,
    events: [
      { id: 'f1', kind: 'closed',    title: 'Overnight summary loaded',  meta: '17 incidents analyzed since 00:00' },
      { id: 'f2', kind: 'closed',    title: '12 reached HIGH confidence', meta: 'Reasoning quality 71% today' },
      { id: 'f3', kind: 'closed',    title: '3 auto-resolved',           meta: 'No engineer touch required' },
      { id: 'f4', kind: 'closed',    title: 'INC-4501 · link flap recovered', meta: 'Auto-resolved in 8m at 02:14', siteId: 'dal' },
      { id: 'f5', kind: 'closed',    title: 'Posture scan logged',       meta: '12 findings · golden config' },
      { id: 'f6', kind: 'closed',    title: 'Briefing prepared',         meta: 'Ready for shift · 2 watchlist items' },
    ],
  },
  'p1-active': {
    pacingMs: 1500,
    holdMs: 3200,
    events: [
      { id: 'p1', kind: 'alert',     title: 'P1 detected',               meta: 'INC-4521 · BGP to AS7018 down', siteId: 'lax' },
      { id: 'p2', kind: 'reasoning', title: 'Analyzing INC-4521',        meta: 'Cross-referencing config diffs', siteId: 'lax' },
      { id: 'p3', kind: 'reasoning', title: 'Probable cause identified', meta: 'Keepalive timeout · upstream maint',  siteId: 'lax' },
      { id: 'p4', kind: 'alert',     title: 'Blast radius mapped',       meta: '3 distribution switches isolated',     siteId: 'lax' },
      { id: 'p5', kind: 'executing', title: 'BGP-Recovery runbook fired', meta: 'Auto-execute · 7 steps queued',       siteId: 'lax' },
      { id: 'p6', kind: 'executing', title: 'Step 3 of 7',               meta: 'Clearing BGP session state',           siteId: 'lax' },
      { id: 'p7', kind: 'executing', title: 'Step 5 of 7',               meta: 'Verifying route advertisement',        siteId: 'lax' },
      { id: 'p8', kind: 'reasoning', title: 'Awaiting verification',     meta: '90s observation window opened',        siteId: 'lax' },
    ],
  },
  'connector-down': {
    pacingMs: 2000,
    holdMs: 3500,
    events: [
      { id: 'c1', kind: 'alert',     title: 'Connector unreachable',    meta: 'Singapore · last contact 18 min ago', siteId: 'sin' },
      { id: 'c2', kind: 'reasoning', title: 'Diagnosing connectivity',  meta: 'ICMP, SSH, SNMP all timing out',      siteId: 'sin' },
      { id: 'c3', kind: 'executing', title: 'Retry attempt 1 of 5',     meta: 'SSH timeout · 30s backoff',           siteId: 'sin' },
      { id: 'c4', kind: 'executing', title: 'Retry attempt 2 of 5',     meta: 'Still unreachable · doubling backoff', siteId: 'sin' },
      { id: 'c5', kind: 'alert',     title: 'Cached telemetry stale',   meta: '8 devices · last data 18 min',        siteId: 'sin' },
      { id: 'c6', kind: 'closed',    title: 'On-call notified',         meta: 'Alert acknowledged · investigating' },
    ],
  },
};

const MAX_VISIBLE = 5;
const FADE_OUT_MS = 600;

export function ActivityRail() {
  const demoState = useAppStore((s) => s.demoState);
  const focus = useSceneStore((s) => s.focusSite);
  const story = STORIES[demoState];

  const [visible, setVisible] = useState<StoryEvent[]>([]);
  /** Loop counter — also part of every card's key so re-emerging events get fresh
   *  enter animations on each cycle. */
  const [cycle, setCycle] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    setVisible([]);
    setStepIndex(0);
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    story.events.forEach((ev, i) => {
      const at = (i + 1) * story.pacingMs;
      timers.push(setTimeout(() => {
        if (cancelled) return;
        setStepIndex(i + 1);
        setVisible((v) => {
          const next = [...v, ev];
          // Sliding window: when over capacity, drop oldest.
          return next.slice(Math.max(0, next.length - MAX_VISIBLE));
        });
      }, at));
    });

    // After all events have appeared and the hold elapsed, fade everything and
    // bump the cycle counter so this effect re-runs with the next iteration.
    const finalAt = (story.events.length + 1) * story.pacingMs + story.holdMs;
    timers.push(setTimeout(() => {
      if (cancelled) return;
      setVisible([]);
      timers.push(setTimeout(() => {
        if (cancelled) return;
        setCycle((c) => c + 1);
      }, FADE_OUT_MS));
    }, finalAt));

    return () => {
      cancelled = true;
      timers.forEach((t) => clearTimeout(t));
    };
  }, [demoState, cycle, story]);

  // Collapsed by default — the rail used to take up a chunk of the canvas's
  // right edge full-time. Now it's a single-event pill anchored just under
  // the SubBar; click expands the full tape downward.
  const [expanded, setExpanded] = useState(false);
  const latest = visible.length > 0 ? visible[visible.length - 1] : null;
  const stepLabel = `${Math.min(stepIndex, story.events.length)} of ${story.events.length}`;

  return (
    <div className="pointer-events-auto absolute right-6 top-3 z-10 flex w-[296px] flex-col gap-1.5">
      {expanded ? (
        <button
          type="button"
          onClick={() => setExpanded(false)}
          className="group flex items-center justify-between gap-2 px-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground"
          aria-label="Collapse REAP activity"
        >
          <span>REAP activity</span>
          <span className="flex items-center gap-1.5 text-status-healthy">
            <motion.span
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-block size-1.5 rounded-full bg-status-healthy"
            />
            step {stepLabel}
          </span>
          <IconChevronUp size={12} className="text-muted-foreground group-hover:text-foreground" />
        </button>
      ) : (
        <CollapsedPill
          latest={latest}
          stepLabel={stepLabel}
          onClick={() => setExpanded(true)}
        />
      )}

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="rail-stack"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-1.5">
              <AnimatePresence initial={false}>
                {visible.map((ev) => (
                  <EventCard key={`${cycle}-${ev.id}`} ev={ev} onFocus={focus} />
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CollapsedPill({
  latest, stepLabel, onClick,
}: {
  latest: StoryEvent | null;
  stepLabel: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="glass flex items-center gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-muted/40"
      aria-label="Expand REAP activity"
    >
      {latest ? (
        <>
          <EventIcon kind={latest.kind} />
          <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-foreground">
            {latest.title}
          </span>
        </>
      ) : (
        <>
          <motion.span
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-block size-1.5 shrink-0 rounded-full bg-status-healthy"
          />
          <span className="flex-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            REAP activity
          </span>
        </>
      )}
      <span className="font-mono text-[10px] text-muted-foreground">{stepLabel}</span>
      <IconChevronDown size={12} className="text-muted-foreground" />
    </button>
  );
}

function EventCard({ ev, onFocus }: { ev: StoryEvent; onFocus: (id: string) => void }) {
  return (
    <motion.button
      type="button"
      onClick={ev.siteId ? () => onFocus(ev.siteId!) : undefined}
      initial={{ x: 24, opacity: 0, height: 0, marginTop: 0 }}
      animate={{ x: 0, opacity: 1, height: 'auto', marginTop: 0 }}
      exit={{ x: -24, opacity: 0, height: 0, marginTop: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 28 }}
      className={cn(
        'glass flex flex-col gap-1 overflow-hidden rounded-md px-3 py-2.5 text-left',
        ev.siteId && 'cursor-pointer transition-colors hover:bg-muted/40',
        !ev.siteId && 'cursor-default',
      )}
    >
      <div className="flex items-center gap-2">
        <EventIcon kind={ev.kind} />
        <span className="flex-1 truncate text-body font-medium text-foreground">{ev.title}</span>
      </div>
      <div className="truncate font-mono text-[11px] text-muted-foreground">{ev.meta}</div>
    </motion.button>
  );
}

function EventIcon({ kind }: { kind: EventKind }) {
  if (kind === 'reasoning') {
    return (
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary"
      >
        <IconBrain size={12} />
      </motion.span>
    );
  }
  if (kind === 'executing') {
    return (
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-status-warning-subtle text-status-warning">
        <IconPlayerPlay size={12} />
      </span>
    );
  }
  if (kind === 'alert') {
    return (
      <motion.span
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        className="flex size-5 shrink-0 items-center justify-center rounded-full bg-destructive/15 text-destructive"
      >
        <IconAlertCircle size={12} />
      </motion.span>
    );
  }
  if (kind === 'streaming') {
    return (
      <motion.span
        animate={{ opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary"
      >
        <IconActivity size={12} />
      </motion.span>
    );
  }
  if (kind === 'polling') {
    return (
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
      >
        <IconRefresh size={12} />
      </motion.span>
    );
  }
  // closed
  return (
    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-status-healthy-subtle text-status-healthy">
      <IconCheck size={12} />
    </span>
  );
}
