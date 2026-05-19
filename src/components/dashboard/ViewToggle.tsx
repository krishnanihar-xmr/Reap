import { useAppStore } from '@/state/app-store';
import { cn } from '@/lib/cn';

export function ViewToggle() {
  const view = useAppStore((s) => s.view);
  const setView = useAppStore((s) => s.setView);
  return (
    <div className="flex items-center rounded-full bg-muted p-[3px]">
      {(['operations', 'analytics'] as const).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => setView(v)}
          className={cn(
            'rounded-full px-3.5 py-[5px] text-caption font-medium capitalize transition-colors',
            view === v ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
