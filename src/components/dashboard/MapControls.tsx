import { IconPlus, IconMinus, IconFrame } from '@tabler/icons-react';
import { useSceneStore } from '@/state/scene-store';

export function MapControls() {
  const clearFocus = useSceneStore((s) => s.clearFocus);
  return (
    <div className="glass absolute left-6 top-5 z-10 flex flex-col overflow-hidden rounded-md">
      <button aria-label="Zoom in"  className="flex size-8 items-center justify-center border-b border-border text-muted-foreground hover:bg-muted hover:text-foreground"><IconPlus  size={16} /></button>
      <button aria-label="Zoom out" className="flex size-8 items-center justify-center border-b border-border text-muted-foreground hover:bg-muted hover:text-foreground"><IconMinus size={16} /></button>
      <button aria-label="Fit to fleet" onClick={clearFocus} className="flex size-8 items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground"><IconFrame size={16} /></button>
    </div>
  );
}
