import type { ReactNode } from 'react';

type Props = { title: string; description: string; icon?: ReactNode };

export function StubPage({ title, description, icon }: Props) {
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center gap-4 p-12 text-center">
      {icon && <div className="text-muted-foreground">{icon}</div>}
      <h1 className="text-h1 font-semibold text-foreground">{title}</h1>
      <p className="max-w-prose text-body text-muted-foreground">{description}</p>
      <span className="overline text-muted-foreground">Phase 1 — coming soon</span>
    </div>
  );
}
