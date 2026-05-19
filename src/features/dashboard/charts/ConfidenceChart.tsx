import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { HIGH_CONFIDENCE_WEEKLY } from '@/data/analytics';

const TICK = { fontFamily: 'DM Mono, monospace', fontSize: 11, fill: '#73858C' };

export function ConfidenceChart() {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={HIGH_CONFIDENCE_WEEKLY} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
        <defs>
          <linearGradient id="conf" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#15803D" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#15803D" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#E3E7E8" vertical={false} />
        <XAxis dataKey="week" tick={TICK} axisLine={false} tickLine={false} />
        <YAxis tick={TICK} axisLine={false} tickLine={false} domain={[50, 100]} tickFormatter={(v) => `${v}%`} />
        <Tooltip contentStyle={{ fontFamily: 'DM Sans', fontSize: 12 }} />
        <Area type="monotone" dataKey="rate" stroke="#15803D" strokeWidth={2} fill="url(#conf)" dot={{ r: 5 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
