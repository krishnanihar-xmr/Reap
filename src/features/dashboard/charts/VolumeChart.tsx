import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { VOLUME_WEEKLY } from '@/data/analytics';

const TICK = { fontFamily: 'DM Mono, monospace', fontSize: 11, fill: '#73858C' };

export function VolumeChart() {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={VOLUME_WEEKLY} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
        <CartesianGrid stroke="#E3E7E8" vertical={false} />
        <XAxis dataKey="week" tick={TICK} axisLine={false} tickLine={false} />
        <YAxis tick={TICK} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ fontFamily: 'DM Sans', fontSize: 12 }} />
        <Bar dataKey="incidents" fill="#0F3460" radius={[2, 2, 0, 0]} barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  );
}
