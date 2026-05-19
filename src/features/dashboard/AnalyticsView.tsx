import { IconTrendingDown, IconTrendingUp } from '@tabler/icons-react';
import { MTTRChart } from './charts/MTTRChart';
import { VolumeChart } from './charts/VolumeChart';
import { ConfidenceChart } from './charts/ConfidenceChart';
import { CategoryChart } from './charts/CategoryChart';
import { ChronicTable } from './charts/ChronicTable';

export function AnalyticsView() {
  return (
    <div className="absolute inset-0 overflow-y-auto bg-background p-6">
      <div className="mb-5 flex items-center justify-between">
        <div className="font-mono text-small text-muted-foreground">
          Operations Analytics · <strong className="font-medium text-foreground">last 30 days</strong>
        </div>
        <div className="flex rounded-md border border-border bg-card p-0.5">
          {['7d', '30d', '90d'].map((r) => (
            <button
              key={r}
              className={`rounded px-3 py-1 font-mono text-[11px] font-medium ${r === '30d' ? 'bg-foreground text-background' : 'text-muted-foreground'}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-5 grid grid-cols-4 gap-3">
        <KPI label="Total incidents"        value="312"  delta={{ dir: 'down', label: '18% vs prior period' }} />
        <KPI label="MTTR · critical"        value="11"   unit="m"  delta={{ dir: 'down', label: 'down from 18m' }} />
        <KPI label="REAP HIGH confidence"   value="71"   unit="%"  delta={{ dir: 'up',   label: '+8 pts' }} />
        <KPI label="Runbook success"        value="89"   unit="%"  delta={{ dir: 'up',   label: '+3 pts' }} />
      </div>

      <div className="mb-4 grid grid-cols-2 gap-4">
        <ChartCard title="MTTR trend" sub="by severity, last 4 weeks"><MTTRChart /></ChartCard>
        <ChartCard title="Incident volume" sub="weekly, last 12 weeks"><VolumeChart /></ChartCard>
      </div>
      <div className="mb-4 grid grid-cols-2 gap-4">
        <ChartCard title="REAP HIGH confidence rate" sub="headline reasoning quality metric"><ConfidenceChart /></ChartCard>
        <ChartCard title="Incidents by category" sub="last 30 days · 312 total"><CategoryChart /></ChartCard>
      </div>
      <ChartCard title="Chronic devices" sub="top 10 by incident count · last 30 days">
        <ChronicTable />
      </ChartCard>
    </div>
  );
}

function ChartCard({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-border bg-card px-5 py-4">
      <div className="mb-3">
        <div className="text-body font-medium text-foreground">{title}</div>
        <div className="font-mono text-[11px] text-muted-foreground">{sub}</div>
      </div>
      {children}
    </div>
  );
}

function KPI({
  label, value, unit, delta,
}: { label: string; value: string; unit?: string; delta: { dir: 'up' | 'down'; label: string } }) {
  return (
    <div className="rounded-md border border-border bg-card px-4 py-4">
      <div className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{label}</div>
      <div className="font-mono text-[28px] font-medium leading-none text-foreground">
        {value}{unit && <span className="text-[14px] text-muted-foreground">{unit}</span>}
      </div>
      <div className="mt-2 flex items-center gap-1 font-mono text-[11px] text-status-healthy">
        {delta.dir === 'up' ? <IconTrendingUp size={13} /> : <IconTrendingDown size={13} />}
        {delta.label}
      </div>
    </div>
  );
}
