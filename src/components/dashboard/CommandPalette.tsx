import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  IconSearch, IconCpu, IconAlertOctagon, IconListCheck, IconReportAnalytics, IconBuilding,
} from '@tabler/icons-react';
import { useAppStore } from '@/state/app-store';
import { useSceneStore } from '@/state/scene-store';
import { SITES } from '@/data/sites';
import { INCIDENTS } from '@/data/incidents';
import { RUNBOOKS } from '@/data/runbooks';
import { cn } from '@/lib/cn';

type Kind = 'site' | 'incident' | 'runbook' | 'report' | 'tenant';

type Result = {
  kind: Kind;
  id: string;
  label: string;
  meta?: string;
  action: () => void;
};

// Static seed results: rendered when the user opens the palette with an empty query.
// Matches the brief's §Global Search categories.
const REPORT_SEEDS = [
  { id: 'r-shift', label: 'Shift handoff · last 8h', meta: 'auto-generated' },
  { id: 'r-week',  label: 'Weekly operational summary', meta: 'this week' },
];

export function CommandPalette() {
  const open = useAppStore((s) => s.searchOpen);
  const setOpen = useAppStore((s) => s.setSearchOpen);
  const focus = useSceneStore((s) => s.focusSite);
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global Cmd+K / Ctrl+K — handled even when the palette is closed.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const next = !useAppStore.getState().searchOpen;
        useAppStore.getState().setSearchOpen(next);
      } else if (e.key === 'Escape' && useAppStore.getState().searchOpen) {
        useAppStore.getState().setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQ('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo<Result[]>(() => {
    const needle = q.trim().toLowerCase();
    const out: Result[] = [];

    if (!needle) {
      // Default: surface the top 3 sites + a couple of suggested reports
      for (const s of SITES.slice(0, 3)) {
        out.push({
          kind: 'site',
          id: s.id,
          label: `${s.name} · ${s.city}`,
          meta: `${s.devices} devices`,
          action: () => { focus(s.id); setOpen(false); },
        });
      }
      for (const r of REPORT_SEEDS) {
        out.push({
          kind: 'report',
          id: r.id,
          label: r.label,
          meta: r.meta,
          action: () => { navigate('/reports'); setOpen(false); },
        });
      }
      return out;
    }

    for (const s of SITES) {
      if (s.name.toLowerCase().includes(needle) || s.city.toLowerCase().includes(needle) || s.id.includes(needle)) {
        out.push({
          kind: 'site',
          id: s.id,
          label: `${s.name} · ${s.city}`,
          meta: `${s.devices} devices`,
          action: () => { focus(s.id); setOpen(false); },
        });
      }
    }
    for (const i of INCIDENTS) {
      const hay = `${i.id} ${i.title} ${i.device}`.toLowerCase();
      if (hay.includes(needle)) {
        out.push({
          kind: 'incident',
          id: i.id,
          label: `${i.title} · ${i.device}`,
          meta: `${i.id} · ${i.priority}`,
          action: () => { focus(i.siteId); setOpen(false); },
        });
      }
    }
    for (const r of RUNBOOKS) {
      if (r.name.toLowerCase().includes(needle) || r.issueType.toLowerCase().includes(needle)) {
        out.push({
          kind: 'runbook',
          id: r.id,
          label: r.name,
          meta: `${r.issueType} · ${Math.round(r.successRate * 100)}% success`,
          action: () => { navigate('/runbooks'); setOpen(false); },
        });
      }
    }
    return out.slice(0, 12);
  }, [q, focus, navigate, setOpen]);

  // Reset highlight when the result list changes
  useEffect(() => { setActiveIndex(0); }, [results.length]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      results[activeIndex]?.action();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 px-4 pt-[14vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[600px] overflow-hidden rounded-xl border border-border bg-popover shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <IconSearch size={18} className="text-muted-foreground" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search devices, incidents, runbooks…"
                className="flex-1 bg-transparent text-body text-foreground placeholder:text-muted-foreground outline-none"
              />
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">esc</kbd>
            </div>
            <div className="max-h-[420px] overflow-y-auto py-1">
              {results.length === 0 ? (
                <div className="px-4 py-8 text-center text-body text-muted-foreground">
                  No results for <span className="text-foreground">"{q}"</span>
                </div>
              ) : (
                <ResultList results={results} activeIndex={activeIndex} setActiveIndex={setActiveIndex} />
              )}
            </div>
            <div className="flex items-center justify-between border-t border-border bg-card px-3.5 py-2 font-mono text-[10px] text-muted-foreground">
              <span>↑↓ navigate · ↵ select · ⌘K toggle</span>
              <span>devices · incidents · runbooks · reports</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const kindIcon: Record<Kind, React.ReactNode> = {
  site:     <IconCpu size={14} />,
  incident: <IconAlertOctagon size={14} />,
  runbook:  <IconListCheck size={14} />,
  report:   <IconReportAnalytics size={14} />,
  tenant:   <IconBuilding size={14} />,
};

const kindBg: Record<Kind, string> = {
  site:     'bg-meridian-800/40 text-meridian-300',
  incident: 'bg-destructive/15 text-destructive',
  runbook:  'bg-status-warning-subtle text-status-warning',
  report:   'bg-muted text-muted-foreground',
  tenant:   'bg-muted text-muted-foreground',
};

function ResultList({
  results, activeIndex, setActiveIndex,
}: {
  results: Result[];
  activeIndex: number;
  setActiveIndex: (i: number) => void;
}) {
  return (
    <>
      {results.map((r, i) => (
        <button
          key={`${r.kind}-${r.id}`}
          type="button"
          onClick={r.action}
          onMouseEnter={() => setActiveIndex(i)}
          className={cn(
            'flex w-full items-center gap-3 px-4 py-2.5 text-left text-body',
            i === activeIndex ? 'bg-muted' : 'hover:bg-muted/60',
          )}
        >
          <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-md', kindBg[r.kind])}>
            {kindIcon[r.kind]}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-foreground">{r.label}</div>
            {r.meta && <div className="truncate font-mono text-[11px] text-muted-foreground">{r.meta}</div>}
          </div>
          <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            {r.kind}
          </span>
        </button>
      ))}
    </>
  );
}
