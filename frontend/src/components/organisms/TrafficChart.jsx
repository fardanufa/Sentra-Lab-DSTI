import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DataOriginBadge } from '../atoms';

export function TrafficChart({ series = [], origin }) {
  return (
    <section className="flex flex-col rounded-lg border border-line bg-surface-card p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">Trafik HTTP per jam</h2>
          <p className="mt-0.5 text-xs text-ink-muted">Permintaan yang diterima layanan dummy</p>
        </div>
        {origin && <DataOriginBadge origin={origin} />}
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={series} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#e5eaee" />
            <XAxis
              dataKey="hour"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#6c7f8c', fontSize: 11 }}
              interval="preserveStartEnd"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#6c7f8c', fontSize: 11 }}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: '#f3f6f7' }}
              contentStyle={{
                backgroundColor: '#112432',
                border: 'none',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
              }}
              labelStyle={{ color: '#cbd5e1', marginBottom: '2px' }}
              formatter={(value) => [`${value} req`, 'Trafik']}
            />
            <Bar dataKey="requests" fill="#0d7a72" radius={[3, 3, 0, 0]} maxBarSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
