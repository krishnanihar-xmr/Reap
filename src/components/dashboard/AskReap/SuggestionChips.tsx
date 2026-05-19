import { useState } from 'react';
import {
  IconClock, IconTrendingUp, IconAlertCircle, IconRoute, IconHeartbeat,
  IconBrain, IconRadar, IconListCheck, IconUsers,
  IconBulb,
} from '@tabler/icons-react';
import { useAppStore } from '@/state/app-store';
import { useSceneStore } from '@/state/scene-store';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { cn } from '@/lib/cn';

type Chip = { label: string; prompt: string; icon?: React.ReactNode; focusSite?: string };

const OPS: Chip[] = [
  { label: 'What changed overnight?', prompt: 'What changed overnight?',         icon: <IconClock size={14} /> },
  { label: 'Why is CHI trending up?', prompt: 'Why is CHI trending up?',         icon: <IconTrendingUp size={14} />, focusSite: 'chi' },
  { label: 'Show chronic devices',    prompt: 'Show chronic devices',            icon: <IconAlertCircle size={14} /> },
  { label: 'Trace a path',            prompt: 'Trace path from HQ to DC1',       icon: <IconRoute size={14} /> },
  { label: 'Run health check',        prompt: 'Run health check on all sites',   icon: <IconHeartbeat size={14} /> },
];

const FIRST_LOGIN: Chip[] = [
  { label: 'Show what changed',     prompt: 'Show me what changed',        icon: <IconClock size={14} /> },
  { label: 'Open CHI watchlist',    prompt: 'Open the CHI watchlist item', icon: <IconTrendingUp size={14} />, focusSite: 'chi' },
  { label: 'Dismiss briefing',      prompt: 'Dismiss briefing',            icon: <IconAlertCircle size={14} /> },
];

const P1: Chip[] = [
  { label: 'Walk me through reasoning', prompt: 'Walk me through your reasoning', icon: <IconBrain size={14} /> },
  { label: 'Show blast radius',         prompt: 'Show the blast radius',          icon: <IconRadar size={14} />, focusSite: 'lax' },
  { label: 'Other runbooks',            prompt: 'What other runbooks fit?',       icon: <IconListCheck size={14} /> },
  { label: 'Open War Room',             prompt: 'Open War Room',                   icon: <IconUsers size={14} /> },
];

type Props = { onPick: (prompt: string) => void };

/**
 * Sparkles/bulb toggle that lives inside the AskReap input bar. Clicking opens
 * a small popover above the input with state-aware chips. Picking one fills the
 * input and closes the popover. Keeps the input bar tidy and leaves the
 * ContextCard sitting directly above the input.
 */
export function SuggestionChips({ onPick }: Props) {
  const [open, setOpen] = useState(false);
  const demoState = useAppStore((s) => s.demoState);
  const focus = useSceneStore((s) => s.focusSite);

  const chips =
    demoState === 'first-login' ? FIRST_LOGIN :
    demoState === 'p1-active'   ? P1 :
                                  OPS;

  const pick = (c: Chip) => {
    onPick(c.prompt);
    if (c.focusSite) focus(c.focusSite);
    setOpen(false);
  };

  const stateLabel =
    demoState === 'p1-active'   ? 'During this incident' :
    demoState === 'first-login' ? 'Start your shift' :
    demoState === 'connector-down' ? 'Connector down' :
    'Suggested';

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Suggestions"
          className={cn(
            'flex size-8 items-center justify-center rounded-md transition-colors',
            open
              ? 'bg-primary/15 text-primary'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          <IconBulb size={16} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={12}
        className="min-w-[280px] max-w-[320px]"
      >
        <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
          <span className="overline text-muted-foreground">{stateLabel}</span>
          <span className="font-mono text-[11px] text-muted-foreground">{chips.length}</span>
        </div>
        <div className="py-1">
          {chips.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => pick(c)}
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-body text-foreground hover:bg-muted"
            >
              {c.icon && (
                <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  {c.icon}
                </span>
              )}
              <span className="truncate">{c.label}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
