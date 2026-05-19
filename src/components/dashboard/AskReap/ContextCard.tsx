import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  IconSparkles, IconPlayerPlay, IconX, IconHeartbeat, IconEye, IconArrowUpRight,
  IconArrowLeft, IconNetwork,
} from '@tabler/icons-react';
import { useAppStore } from '@/state/app-store';
import { useSceneStore } from '@/state/scene-store';
import { useIncidents } from '@/state/incidents-store';
import { SITE_BY_ID, type Site } from '@/data/sites';
import { type Incident, type Priority, relativeTime } from '@/data/incidents';
import { WATCHLIST, type WatchlistItem } from '@/data/watchlist';
import { DEVICES_BY_SITE, type DeviceRole, type DeviceVendor } from '@/data/devices';
import { LINKS } from '@/data/topology';
import { cn } from '@/lib/cn';

// Serial-number formatters — give content a manifest feel. INC-4521 → INC-04521.P1
// (numeric padded to 5, priority tag suffixed). LAX with 58 devices → LAX-058.
const serializeIncident = (i: Incident): string => {
  const num = (i.id.match(/\d+/)?.[0] ?? '0').padStart(5, '0');
  return `INC-${num}.${i.priority}`;
};
const serializeSite = (s: Site): string =>
  `${s.name}-${String(s.devices).padStart(3, '0')}`;

type Confidence = 'HIGH' | 'MEDIUM' | 'LOW';

type AnalysisEntry = {
  analysis: string;
  confidence: Confidence;
  runbook?: string;
};

// REAP's reasoning per incident. Hardcoded for the demo — in production these come
// from the reasoning engine via the incident object itself.
const ANALYSES: Record<string, AnalysisEntry> = {
  'INC-4521': {
    analysis: "Likely keepalive timeout after the upstream maintenance window ended at 18:42. Session hasn't re-established. Three distribution switches downstream are isolated from external routing.",
    confidence: 'HIGH',
    runbook: 'BGP-Recovery',
  },
  'INC-4498': {
    analysis: 'Frequent up/down transitions on Gi1/0/24. Pattern matches SFP degradation or a cable fault on the patch-panel side. The trunk VLAN drops on each transition.',
    confidence: 'HIGH',
    runbook: 'Link Flap Diagnostic',
  },
  'INC-4502': {
    analysis: 'Adjacency is bouncing every 47–90 seconds. DBD exchange fails after Hello succeeds — strongly suggests an MTU mismatch on the link to RTR-CHI-3.',
    confidence: 'MEDIUM',
    runbook: 'BGP-Recovery',
  },
  'INC-4495': {
    analysis: 'CRC error rate climbed from 0.001% to 0.4% over 72 hours. Pattern matches a degrading fiber transceiver — predicting complete link loss within ~36 hours if left untreated.',
    confidence: 'HIGH',
    runbook: 'Link Flap Diagnostic',
  },
  'INC-4472': {
    analysis: 'Sporadic disassociations on AP-HQ-7. RF interference profile suggests a rogue 2.4 GHz device — likely a microwave or Bluetooth beacon in the conference room.',
    confidence: 'MEDIUM',
    runbook: 'High CPU Triage',
  },
  'INC-4485': {
    analysis: 'The 32-bit counter on Gi0/1 rolled over after ~72 h of high throughput. No impact — telemetry will resync on the next polling cycle.',
    confidence: 'HIGH',
  },
  'INC-4482': {
    analysis: 'NTP offset to the internal server drifted past the 50 ms threshold. Likely a stratum-2 reachability issue. Verify upstream NTP servers.',
    confidence: 'MEDIUM',
  },
  'INC-4478': {
    analysis: 'Logging buffer at 87% capacity. Reset discards oldest entries — export to syslog first if forensics matter.',
    confidence: 'HIGH',
  },
};

const PRIORITY_ORDER: Record<Priority, number> = { P1: 0, P2: 1, P3: 2, P4: 3 };

type CardShape =
  | { kind: 'briefing' }
  | { kind: 'incident'; site: Site; incident: Incident; entry: AnalysisEntry }
  | { kind: 'watching'; site: Site; signal: WatchlistItem }
  | { kind: 'healthy';  site: Site }
  | { kind: 'site-topology'; site: Site; affected: Incident | null };

function useCardShape(): { shape: CardShape | null; siteFocused: boolean } {
  const focusedId = useSceneStore((s) => s.focusedSiteId);
  const drillLevel = useSceneStore((s) => s.drillLevel);
  const incidents = useIncidents();
  const demoState = useAppStore((s) => s.demoState);
  const briefingPinned = useAppStore((s) => s.briefingPinned);
  const briefingDismissed = useAppStore((s) => s.briefingDismissed);
  const incidentDismissed = useAppStore((s) => s.incidentDismissed);

  // Focused site → site context card.
  if (focusedId) {
    const site = SITE_BY_ID[focusedId];
    if (site) {
      // Drilled into the site topology view: a single dedicated body wins over
      // incident/watching/healthy so the user sees topology metadata, not the
      // global context that brought them here.
      if (drillLevel === 'site') {
        const siteIncidents = incidents.filter((i) => i.siteId === focusedId);
        const top = siteIncidents.length > 0
          ? [...siteIncidents].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])[0]
          : null;
        return { shape: { kind: 'site-topology', site, affected: top }, siteFocused: true };
      }
      // Standard zoomed-site card: incident > watching > healthy.
      const siteIncidents = incidents.filter((i) => i.siteId === focusedId);
      if (siteIncidents.length > 0) {
        const top = [...siteIncidents].sort(
          (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
        )[0];
        const entry = ANALYSES[top.id] ?? {
          analysis: 'REAP is still gathering signal — confidence is low. Recommend manual review before acting.',
          confidence: 'LOW' as const,
        };
        return { shape: { kind: 'incident', site, incident: top, entry }, siteFocused: true };
      }
      const signal = WATCHLIST.find((w) => w.siteId === focusedId);
      if (signal) return { shape: { kind: 'watching', site, signal }, siteFocused: true };
      return { shape: { kind: 'healthy', site }, siteFocused: true };
    }
  }

  // No focus — synthetic auto-attention during p1-active until user dismisses
  if (demoState === 'p1-active' && !incidentDismissed) {
    const topP1 = incidents.find((i) => i.priority === 'P1');
    if (topP1) {
      const site = SITE_BY_ID[topP1.siteId];
      const entry = ANALYSES[topP1.id] ?? { analysis: '', confidence: 'HIGH' as const };
      if (site) return { shape: { kind: 'incident', site, incident: topP1, entry }, siteFocused: false };
    }
  }

  // Briefing — first-login by default, or any time the user pins it from the top bar
  if (briefingPinned || (demoState === 'first-login' && !briefingDismissed)) {
    return { shape: { kind: 'briefing' }, siteFocused: false };
  }

  return { shape: null, siteFocused: false };
}

export function ContextCard() {
  const { shape, siteFocused } = useCardShape();
  const clearFocus = useSceneStore((s) => s.clearFocus);
  const setBriefingPinned = useAppStore((s) => s.setBriefingPinned);
  const setBriefingDismissed = useAppStore((s) => s.setBriefingDismissed);
  const setIncidentDismissed = useAppStore((s) => s.setIncidentDismissed);

  const dismiss = () => {
    if (!shape) return;
    if (shape.kind === 'briefing') {
      setBriefingDismissed(true);
      setBriefingPinned(false);
      return;
    }
    if (siteFocused) {
      // Card was driven by a focused site — un-focusing it returns the camera home
      // and hides the card via the focusedId selector.
      clearFocus();
      return;
    }
    // Synthetic incident attention (p1-active without focus) — remember dismissal.
    setIncidentDismissed(true);
  };

  // Key drives AnimatePresence — distinct incidents/sites swap with full exit/enter.
  const key = !shape
    ? 'none'
    : shape.kind === 'briefing'
      ? 'briefing'
      : shape.kind === 'incident'
        ? `inc-${shape.incident.id}`
        : shape.kind === 'site-topology'
          ? `topo-${shape.site.id}`
          : `site-${shape.site.id}-${shape.kind}`;

  // Incident cards snap in with mechanical easing (HUD framing reinforces the
  // "system has surfaced something" feel). Briefing/healthy/watching use the
  // softer spring.
  const transition =
    shape?.kind === 'incident'
      ? { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const }
      : { type: 'spring', stiffness: 280, damping: 24 } as const;

  return (
    <AnimatePresence mode="wait">
      {shape && (
        <motion.div
          key={key}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 12, opacity: 0 }}
          transition={transition}
          className="glass relative mb-2.5 rounded-lg px-4 py-4"
        >
          <HudBrackets />
          <button
            type="button"
            aria-label="Dismiss"
            onClick={dismiss}
            className="absolute right-3 top-3 z-10 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <IconX size={14} />
          </button>

          {shape.kind === 'briefing' && <BriefingBody />}
          {shape.kind === 'incident' && (
            <IncidentBody site={shape.site} incident={shape.incident} entry={shape.entry} />
          )}
          {shape.kind === 'watching' && (
            <WatchingBody site={shape.site} signal={shape.signal} />
          )}
          {shape.kind === 'healthy' && <HealthyBody site={shape.site} />}
          {shape.kind === 'site-topology' && (
            <SiteTopologyBody site={shape.site} affected={shape.affected} />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Four 1px L-shaped corner marks — HUD framing. Sits absolutely over the parent
 * card. Decorative; non-interactive.
 */
function HudBrackets() {
  const base = 'pointer-events-none absolute size-3 border-meridian-400/60';
  return (
    <>
      <span aria-hidden className={cn(base, '-left-px -top-px border-l border-t')} />
      <span aria-hidden className={cn(base, '-right-px -top-px border-r border-t')} />
      <span aria-hidden className={cn(base, '-bottom-px -left-px border-l border-b')} />
      <span aria-hidden className={cn(base, '-bottom-px -right-px border-r border-b')} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Card headers                                                       */
/* ------------------------------------------------------------------ */

function CardHeader({
  pillTone, pillLabel,
}: {
  pillTone: 'healthy' | 'watch' | 'alert' | 'neutral';
  pillLabel: string;
}) {
  const toneClass =
    pillTone === 'alert' ? 'bg-destructive/15 text-destructive' :
    pillTone === 'watch' ? 'bg-status-warning-subtle text-status-warning' :
    pillTone === 'healthy' ? 'bg-status-healthy-subtle text-status-healthy' :
    'bg-muted text-muted-foreground';
  return (
    <div className="mb-2.5 flex items-center gap-2.5 pr-7">
      <div className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <IconSparkles size={14} />
      </div>
      <span className="text-body font-medium text-foreground">REAP</span>
      <span className={cn('ml-auto rounded-full px-2 py-px font-mono text-[10px] uppercase tracking-wider', toneClass)}>
        {pillLabel}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Briefing                                                           */
/* ------------------------------------------------------------------ */

function BriefingBody() {
  return (
    <>
      <CardHeader pillTone="neutral" pillLabel="Morning briefing" />
      <div className="space-y-1.5 text-body leading-relaxed text-foreground">
        <p>Morning. Quiet overnight — one P3 auto-resolved at 02:14 via the link-flap runbook.</p>
        <p>CHI router CPU has been trending up for 8 hours, worth a glance. Two new watchlist items since Friday.</p>
        <p>Otherwise the network is healthy. <span className="text-muted-foreground">Last P1 was 6 days ago.</span></p>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Incident                                                           */
/* ------------------------------------------------------------------ */

function IncidentBody({
  site, incident, entry,
}: {
  site: Site;
  incident: Incident;
  entry: AnalysisEntry;
}) {
  const confidenceTone: 'healthy' | 'watch' | 'neutral' =
    entry.confidence === 'HIGH' ? 'healthy' :
    entry.confidence === 'MEDIUM' ? 'watch' :
    'neutral';
  const metaParts = [incident.device, relativeTime(incident.ageMinutes)];
  if (incident.meta) metaParts.push(incident.meta);

  return (
    <>
      <CardHeader pillTone={confidenceTone} pillLabel={`${entry.confidence} confidence`} />
      <div className="border-y border-border py-2">
        <div className="flex items-center gap-2 text-body font-medium text-foreground">
          <PriorityChip priority={incident.priority} />
          <span className="truncate">{incident.title}</span>
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          <span className="text-foreground">{serializeIncident(incident)}</span>
          <span className="text-border-strong">·</span>
          <span>{serializeSite(site)}</span>
          {metaParts.map((p, i) => (
            <span key={i} className="contents">
              <span className="text-border-strong">·</span>
              <span className="truncate">{p}</span>
            </span>
          ))}
        </div>
      </div>
      <p className="mt-3 text-body leading-relaxed text-foreground">{entry.analysis}</p>
      <div className="mt-3 flex flex-col gap-2">
        {entry.runbook ? (
          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-md bg-foreground px-3.5 py-2.5 text-body font-medium text-background hover:opacity-95"
          >
            <IconPlayerPlay size={14} />
            Run {entry.runbook} runbook
          </button>
        ) : (
          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-md bg-foreground px-3.5 py-2.5 text-body font-medium text-background hover:opacity-95"
          >
            <IconArrowUpRight size={14} />
            Open {serializeIncident(incident)} in Investigation Workspace
          </button>
        )}
        <div className="flex gap-2">
          <SecondaryAction>Reasoning</SecondaryAction>
          <SecondaryAction>Evidence</SecondaryAction>
          <ViewTopologyAction />
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Watching (no incident, but watchlist signal)                       */
/* ------------------------------------------------------------------ */

function WatchingBody({ site, signal }: { site: Site; signal: WatchlistItem }) {
  return (
    <>
      <CardHeader pillTone="watch" pillLabel="Watching" />
      <div className="border-y border-border py-2">
        <div className="flex items-center gap-2 text-body font-medium text-foreground">
          <IconEye size={14} className="text-status-warning" />
          {signal.title}
        </div>
        <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
          <span className="text-foreground">{serializeSite(site)}</span> · {signal.meta}
        </div>
      </div>
      <p className="mt-3 text-body leading-relaxed text-foreground">
        Signal is trending in the wrong direction but hasn't crossed an incident threshold yet.
        Promote to an incident to start a ticket and full reasoning, or run a focused check.
      </p>
      <div className="mt-3 flex flex-col gap-2">
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-md bg-foreground px-3.5 py-2.5 text-body font-medium text-background hover:opacity-95"
        >
          <IconArrowUpRight size={14} />
          Promote to incident
        </button>
        <div className="flex gap-2">
          <SecondaryAction>Focused check</SecondaryAction>
          <SecondaryAction>Watchlist</SecondaryAction>
          <ViewTopologyAction />
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Healthy                                                            */
/* ------------------------------------------------------------------ */

function HealthyBody({ site }: { site: Site }) {
  const tone: 'healthy' | 'watch' = site.health === 'watch' ? 'watch' : 'healthy';
  return (
    <>
      <CardHeader pillTone={tone} pillLabel={site.health === 'watch' ? 'Watching' : 'Healthy'} />
      <div className="border-y border-border py-2">
        <div className="text-body font-medium text-foreground">{site.name} — {site.city}</div>
        <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
          <span className="text-foreground">{serializeSite(site)}</span>
          {' · '}{site.up} of {site.devices} devices online
          {site.degraded > 0 && <> · <span className="text-status-warning">{site.degraded} degraded</span></>}
          {' · '}last event {site.lastEvent}
        </div>
      </div>
      <p className="mt-3 text-body leading-relaxed text-foreground">
        {site.health === 'watch'
          ? `${site.name} is functional but REAP is tracking ${site.watching} early-warning signal${site.watching === 1 ? '' : 's'} here. No active incidents.`
          : `${site.name} is steady. No active incidents and no watchlist signals.`}
      </p>
      <div className="mt-3 flex flex-col gap-2">
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-md bg-foreground px-3.5 py-2.5 text-body font-medium text-background hover:opacity-95"
        >
          <IconHeartbeat size={14} />
          Run health check on {site.name}
        </button>
        <div className="flex gap-2">
          <ViewTopologyAction />
          <SecondaryAction>Open telemetry</SecondaryAction>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Site Topology                                                      */
/* ------------------------------------------------------------------ */

function SiteTopologyBody({ site, affected }: { site: Site; affected: Incident | null }) {
  const setDrillLevel = useSceneStore((s) => s.setDrillLevel);
  const devices = DEVICES_BY_SITE[site.id] ?? [];

  const roleCounts = useMemo(() => {
    const c: Record<DeviceRole, number> = { core: 0, distribution: 0, access: 0, firewall: 0, edge: 0 };
    for (const d of devices) c[d.role]++;
    return c;
  }, [devices]);

  const vendorCounts = useMemo(() => {
    const c: Partial<Record<DeviceVendor, number>> = {};
    for (const d of devices) c[d.vendor] = (c[d.vendor] ?? 0) + 1;
    return c;
  }, [devices]);

  const protocolBreakdown = useMemo(() => {
    const ls = LINKS.filter((l) => l.from === site.id || l.to === site.id);
    return {
      gnmi: ls.filter((l) => l.protocol === 'gnmi').length,
      snmp: ls.filter((l) => l.protocol === 'snmp').length,
    };
  }, [site.id]);

  const tone: 'alert' | 'neutral' = affected ? 'alert' : 'neutral';
  const pillLabel = affected ? `${affected.priority} · topology` : 'Topology';

  const roleSummary = (['core', 'distribution', 'access', 'firewall', 'edge'] as DeviceRole[])
    .filter((r) => roleCounts[r] > 0)
    .map((r) => `${roleCounts[r]} ${r}`)
    .join(' · ');

  const vendorSummary = Object.entries(vendorCounts)
    .map(([v, n]) => `${n} ${v}`)
    .join(' · ');

  return (
    <>
      <CardHeader pillTone={tone} pillLabel={pillLabel} />
      <div className="border-y border-border py-2">
        <div className="flex items-center gap-2 text-body font-medium text-foreground">
          <button
            type="button"
            onClick={() => setDrillLevel('global')}
            className="-ml-1 flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={`Back to ${site.name} overview`}
            title={`Back to ${site.name} overview`}
          >
            <IconArrowLeft size={14} />
          </button>
          <IconNetwork size={14} className="text-meridian-300" />
          <span>{site.name} · {site.city} · Topology</span>
        </div>
        <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
          <span className="text-foreground">{devices.length} devices</span>
          {roleSummary && <> · {roleSummary}</>}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[11px]">
        <Stat label="Vendors" value={vendorSummary || '—'} />
        <Stat label="Telemetry" value={`${protocolBreakdown.gnmi} gNMI · ${protocolBreakdown.snmp} SNMP`} />
        {affected ? (
          <Stat label="Affected" value={`${affected.device} · ${affected.title}`} tone="alert" full />
        ) : (
          <Stat label="Health" value={site.health === 'watch' ? `${site.watching} watchlist signal${site.watching === 1 ? '' : 's'}` : 'no active incidents'} full />
        )}
      </div>

      <p className="mt-3 text-body leading-relaxed text-foreground">
        Hover any device in the cluster to inspect IP, version, uptime, and last config change.
        {affected && ' The affected device is highlighted in crimson.'}
      </p>

      <div className="mt-3 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setDrillLevel('global')}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-foreground px-3.5 py-2.5 text-body font-medium text-background hover:opacity-95"
        >
          <IconArrowLeft size={14} />
          Back to {site.name} overview
        </button>
        <div className="flex gap-2">
          <SecondaryAction>Path trace from here</SecondaryAction>
          <SecondaryAction>Open telemetry</SecondaryAction>
        </div>
      </div>
    </>
  );
}

function Stat({
  label, value, tone, full,
}: {
  label: string;
  value: string;
  tone?: 'alert';
  full?: boolean;
}) {
  return (
    <div className={cn('flex flex-col gap-px', full && 'col-span-2')}>
      <span className="text-[9.5px] uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className={cn('truncate text-foreground', tone === 'alert' && 'text-destructive')}>
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  View Topology action — shared by all site bodies                  */
/* ------------------------------------------------------------------ */

function ViewTopologyAction() {
  const setDrillLevel = useSceneStore((s) => s.setDrillLevel);
  return (
    <SecondaryAction accent onClick={() => setDrillLevel('site')}>
      View topology
    </SecondaryAction>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared bits                                                        */
/* ------------------------------------------------------------------ */

const PRIORITY_CLASS: Record<Priority, string> = {
  P1: 'bg-destructive/15 text-destructive',
  P2: 'bg-status-warning-subtle text-status-warning',
  P3: 'bg-amber-500/15 text-amber-500',
  P4: 'bg-muted text-muted-foreground',
};

function PriorityChip({ priority }: { priority: Priority }) {
  return (
    <span className={cn(
      'rounded px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider',
      PRIORITY_CLASS[priority],
    )}>
      {priority}
    </span>
  );
}

function SecondaryAction({
  children, onClick, accent,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  /** Subtle highlight for the primary secondary action (e.g. "View topology"). */
  accent?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex-1 rounded-md border px-3 py-1.5 text-caption font-medium',
        accent
          ? 'border-meridian-600/50 bg-meridian-700/15 text-meridian-200 hover:border-meridian-500/70 hover:bg-meridian-700/30'
          : 'border-border bg-card/40 text-muted-foreground hover:border-border-strong hover:text-foreground',
      )}
    >
      {children}
    </button>
  );
}

