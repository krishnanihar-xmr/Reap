import { CHRONIC } from '@/data/analytics';

export function ChronicTable() {
  return (
    <table className="w-full border-collapse text-body">
      <thead>
        <tr>
          {['Device', 'Site', 'Category', 'Incidents', 'MTTR'].map((h, i) => (
            <th
              key={h}
              className={`border-b border-border px-3.5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground ${i >= 3 ? 'text-right' : 'text-left'}`}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {CHRONIC.map((row) => (
          <tr key={row.device} className="hover:bg-muted">
            <td className="border-b border-border px-3.5 py-2.5 font-mono text-[12px] font-medium text-foreground">{row.device}</td>
            <td className="border-b border-border px-3.5 py-2.5">{row.site}</td>
            <td className="border-b border-border px-3.5 py-2.5">{row.category}</td>
            <td className="border-b border-border px-3.5 py-2.5 text-right font-mono font-medium text-destructive">{row.incidents}</td>
            <td className="border-b border-border px-3.5 py-2.5 text-right font-mono text-muted-foreground">{row.mttrMin}m</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
