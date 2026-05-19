import { useState } from 'react';
import { IconSparkles, IconMicrophone, IconPaperclip, IconArrowUp } from '@tabler/icons-react';
import { ContextCard } from './ContextCard';
import { SuggestionChips } from './SuggestionChips';

export function AskReapBar() {
  const [value, setValue] = useState('');

  return (
    <div id="ask-reap" className="pointer-events-none fixed bottom-5 left-1/2 z-20 w-[680px] max-w-[calc(100%-3rem)] -translate-x-1/2">
      <div className="pointer-events-auto space-y-2.5">
        <ContextCard />
        <div className="glass flex items-center gap-3 rounded-lg pl-4 pr-2 py-2 focus-within:ring-2 focus-within:ring-ring">
          <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <IconSparkles size={14} />
          </span>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Ask REAP about your network…"
            className="flex-1 bg-transparent text-body text-foreground placeholder:text-muted-foreground outline-none"
          />
          <div className="flex items-center gap-1">
            <SuggestionChips onPick={setValue} />
            <button type="button" aria-label="Voice input" className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
              <IconMicrophone size={16} />
            </button>
            <button type="button" aria-label="Attach" className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
              <IconPaperclip size={16} />
            </button>
            <button type="button" aria-label="Send" className="flex size-8 items-center justify-center rounded-md bg-foreground text-background hover:opacity-95">
              <IconArrowUp size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
