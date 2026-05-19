import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { MTTR_WEEKLY } from '@/data/analytics';

const TICK = { fontFamily: 'DM Mono, monospace', fontSize: 11, fill: '#73858C' };
const GRID = '#E3E7E8';

export function MTTRChart() {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={MTTR_WEEKLY} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="week" tick={TICK} axisLine={false} tickLine={false} />
        <YAxis tick={TICK} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}m`} />
        <Tooltip contentStyle={{ fontFamily: 'DM Sans', fontSize: 12 }} />
        <Legend wrapperStyle={{ fontFamily: 'DM Mono', fontSize: 10 }} iconType="circle" />
        <Line type="monotone" dataKey="critical" stroke="#B91C1C" strokeWidth={2} dot={{ r: 4 }} name="Critical" />
        <Line type="monotone" dataKey="high"     stroke="#B45309" strokeWidth={2} dot={{ r: 4 }} name="High" />
        <Line type="monotone" dataKey="medium"   stroke="#52525B" strokeWidth={2} dot={{ r: 4 }} name="Medium" />
      </LineChart>
    </ResponsiveContainer>
  );
}
