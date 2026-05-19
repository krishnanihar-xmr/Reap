import { useState } from 'react';
import { IconX } from '@tabler/icons-react';
import { useAppStore, type DemoState } from '@/state/app-store';
import { cn } from '@/lib/cn';

const STATES: { key: DemoState; label: string }[] = [
  { key: 'first-login',    label: 'First login of day' },
  { key: 'ops',            label: 'Standard ops' },
  { key: 'p1-active',      label: 'P1 active' },
  { key: 'connector-down', label: 'Connector down' },
];

export function DemoPanel() {
  const [hidden, setHidden] = useState(false);
  const demoState = useAppStore((s) => s.demoState);
  const setDemoState = useAppStore((s) => s.setDemoState);

  if (hidden) return null;
  if (!import.meta.env.DEV) return null;

  return (
    <div className="fixed bottom-5 left-5 z-50 flex min-w-[200px] flex-col gap-2.5 rounded-lg bg-foreground p-3.5 text-background shadow-xl">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">Dashboard state</span>
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label="Hide demo controls"
          className="flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-white/10 hover:text-background"
        >
          <IconX size={14} />
        </button>
      </div>
      <div className="flex flex-col gap-1">
        {STATES.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setDemoState(s.key)}
            className={cn(
              'rounded-md border border-white/10 px-2.5 py-1.5 text-left text-caption transition-colors',
              demoState === s.key
                ? 'border-background bg-background text-foreground font-medium'
                : 'hover:bg-white/5',
            )}
          >
            {s.label}
          </button>
        ))}
      </div>
      <p className="mt-0.5 font-mono text-[10px] leading-relaxed text-muted-foreground">
        Try the Analytics tab too →
      </p>
    </div>
  );
}
