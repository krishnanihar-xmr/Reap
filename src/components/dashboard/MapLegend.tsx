export function MapLegend() {
  return (
    <div className="glass absolute bottom-5 left-6 z-10 flex flex-col gap-1.5 rounded-md px-3 py-2.5 font-mono text-[11px] text-muted-foreground">
      <Item dot="ok"       label="Healthy" />
      <Item dot="watch"    label="Watching" />
      <Item dot="incident" label="Incident" />
      <div className="my-0.5 h-px bg-border" />
      <Item seg="ok"     label="Link" />
      <Item seg="failed" label="Failed" />
    </div>
  );
}

function Item({ dot, seg, label }: { dot?: 'ok'|'watch'|'incident'; seg?: 'ok'|'failed'; label: string }) {
  const dotColor =
    dot === 'incident' ? 'bg-destructive/20 border-destructive' :
    dot === 'watch'    ? 'bg-status-warning-subtle border-status-warning' :
    dot === 'ok'       ? 'bg-card border-border-strong' :
    '';
  const segColor =
    seg === 'failed' ? 'bg-destructive' :
    seg === 'ok'     ? 'bg-border-strong' :
    '';
  return (
    <div className="flex items-center gap-2">
      {dot && <span className={`size-2.5 rounded-full border-[1.5px] ${dotColor}`} />}
      {seg && <span className={`h-[2px] w-4 ${segColor}`} />}
      {label}
    </div>
  );
}
