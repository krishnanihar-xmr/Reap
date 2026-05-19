import { useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SIM_RANGE_SEC, SIM_STEP_SEC, useSimTimeStore } from '@/state/sim-time-store';

/**
 * Time-travel control. Drag the track to scrub back through the last 24h; the
 * sim-time store drives every time-sensitive uniform in the scene (link
 * traffic, day/night terminator, cloud drift). [ and ] step ±30m. \ jumps to
 * live.
 */
export function TimeScrubber() {
  const mode = useSimTimeStore((s) => s.mode);
  const offsetSec = useSimTimeStore((s) => s.offsetSec);
  const scrub = useSimTimeStore((s) => s.scrub);
  const step = useSimTimeStore((s) => s.step);
  const goLive = useSimTimeStore((s) => s.goLive);

  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const handlePointer = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const fraction = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      // fraction 0 == 24h ago; fraction 1 == now.
      scrub(-SIM_RANGE_SEC * (1 - fraction));
    },
    [scrub],
  );

  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
    handlePointer(e.clientX);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    handlePointer(e.clientX);
  };
  const onUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    dragging.current = false;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Don't hijack typing in inputs / textareas / contentEditable.
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;

      if (e.key === '[') { e.preventDefault(); step(-SIM_STEP_SEC); }
      else if (e.key === ']') { e.preventDefault(); step(+SIM_STEP_SEC); }
      else if (e.key === '\\') { e.preventDefault(); goLive(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, goLive]);

  const fraction = 1 + offsetSec / SIM_RANGE_SEC; // 0..1
  const isScrubbed = mode === 'scrubbed';

  return (
    <div className="glass fixed bottom-5 right-6 z-20 flex h-9 items-center gap-3 rounded-md px-3 font-mono text-[11px] text-muted-foreground select-none">
      <span className="uppercase tracking-[0.12em] text-[10px]">Time</span>

      <div
        ref={trackRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="relative h-2 w-44 cursor-pointer rounded-sm bg-meridian-900/60"
        style={{ touchAction: 'none' }}
        role="slider"
        aria-label="Time scrubber"
        aria-valuemin={-SIM_RANGE_SEC}
        aria-valuemax={0}
        aria-valuenow={offsetSec}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-sm"
          style={{
            background:
              'linear-gradient(to right, rgba(136,195,221,0.04), rgba(136,195,221,0.22))',
          }}
        />
        {[0.25, 0.5, 0.75].map((p) => (
          <span
            key={p}
            className="pointer-events-none absolute top-0 h-2 w-px bg-meridian-700/80"
            style={{ left: `${p * 100}%` }}
          />
        ))}
        <motion.span
          className="pointer-events-none absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: `${fraction * 100}%`,
            background: isScrubbed ? 'hsl(31, 100%, 60%)' : '#88C3DD',
            boxShadow: isScrubbed
              ? '0 0 10px rgba(255, 165, 90, 0.65)'
              : '0 0 8px rgba(136, 195, 221, 0.55)',
          }}
          animate={isScrubbed ? { scale: [1, 1.18, 1] } : { scale: 1 }}
          transition={{ duration: 1.4, repeat: isScrubbed ? Infinity : 0 }}
        />
      </div>

      <span
        className={isScrubbed ? 'text-status-warning' : 'text-status-healthy'}
        style={{ minWidth: 64 }}
      >
        {fmtOffset(offsetSec)}
      </span>

      <AnimatePresence>
        {isScrubbed && (
          <motion.button
            type="button"
            onClick={goLive}
            initial={{ opacity: 0, width: 0, marginLeft: 0 }}
            animate={{ opacity: 1, width: 'auto', marginLeft: 0 }}
            exit={{ opacity: 0, width: 0, marginLeft: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden rounded border border-status-warning/40 bg-status-warning/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-status-warning hover:bg-status-warning/15"
            title="Return to live (\\)"
          >
            Live
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

function fmtOffset(offsetSec: number): string {
  if (offsetSec === 0) return 'live';
  const abs = Math.abs(offsetSec);
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  if (h === 0) return `−${m}m`;
  if (m === 0) return `−${h}h`;
  return `−${h}h ${m}m`;
}
