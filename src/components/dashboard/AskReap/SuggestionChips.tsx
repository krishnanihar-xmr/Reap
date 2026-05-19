import {
  IconClock, IconTrendingUp, IconAlertCircle, IconRoute, IconHeartbeat,
  IconBrain, IconRadar, IconListCheck, IconUsers,
} from '@tabler/icons-react';
import { useAppStore } from '@/state/app-store';
import { useSceneStore } from '@/state/scene-store';

type Chip = { label: string; prompt: string; icon?: React.ReactNode; focusSite?: string };

const OPS: Chip[] = [
  { label: 'What changed overnight?', prompt: 'What changed overnight?',     icon: <IconClock size={13} /> },
  { label: 'Why is CHI trending up?', prompt: 'Why is CHI trending up?',     icon: <IconTrendingUp size={13} />, focusSite: 'chi' },
  { label: 'Show chronic devices',    prompt: 'Show chronic devices',         icon: <IconAlertCircle size={13} /> },
  { label: 'Trace a path',            prompt: 'Trace path from HQ to DC1',    icon: <IconRoute size={13} /> },
  { label: 'Run health check',        prompt: 'Run health check on all sites', icon: <IconHeartbeat size={13} /> },
];

const FIRST_LOGIN: Chip[] = [
  { label: 'Show what changed', prompt: 'Show me what changed' },
  { label: 'Open CHI item',     prompt: 'Open the CHI watchlist item', focusSite: 'chi' },
  { label: 'Dismiss',           prompt: 'Dismiss briefing' },
];

const P1: Chip[] = [
  { label: 'Walk me through reasoning', prompt: 'Walk me through your reasoning',  icon: <IconBrain size={13} /> },
  { label: 'Show blast radius',         prompt: 'Show the blast radius',           icon: <IconRadar size={13} />, focusSite: 'lax' },
  { label: 'Other runbooks',            prompt: 'What other runbooks fit?',        icon: <IconListCheck size={13} /> },
  { label: 'Open War Room',             prompt: 'Open War Room',                    icon: <IconUsers size={13} /> },
];

type Props = { onPick: (prompt: string) => void };

export function SuggestionChips({ onPick }: Props) {
  const demoState = useAppStore((s) => s.demoState);
  const focus = useSceneStore((s) => s.focusSite);

  const chips =
    demoState === 'first-login' ? FIRST_LOGIN :
    demoState === 'p1-active'   ? P1 :
                                  OPS;

  return (
    <div className="flex flex-wrap justify-center gap-1.5">
      {chips.map((c) => (
        <button
          key={c.label}
          type="button"
          onClick={() => {
            onPick(c.prompt);
            if (c.focusSite) focus(c.focusSite);
          }}
          className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-caption text-muted-foreground transition-all hover:-translate-y-px hover:text-foreground"
        >
          {c.icon}
          {c.label}
        </button>
      ))}
    </div>
  );
}
