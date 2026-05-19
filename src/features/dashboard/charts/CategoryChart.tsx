import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';
import { CATEGORY_BREAKDOWN } from '@/data/analytics';

export function CategoryChart() {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={CATEGORY_BREAKDOWN} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80}>
          {CATEGORY_BREAKDOWN.map((d) => <Cell key={d.name} fill={d.color} />)}
        </Pie>
        <Tooltip contentStyle={{ fontFamily: 'DM Sans', fontSize: 12 }} />
        <Legend wrapperStyle={{ fontFamily: 'DM Mono', fontSize: 11 }} iconType="circle" layout="vertical" verticalAlign="middle" align="right" />
      </PieChart>
    </ResponsiveContainer>
  );
}
