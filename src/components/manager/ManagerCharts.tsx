import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ManagerChartPoint } from '../../types';

interface ManagerChartsProps {
  data: ManagerChartPoint[];
}

export function ManagerCharts({ data }: ManagerChartsProps) {
  if (data.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {/* Win Rate Chart */}
      <div className="cv-card p-5">
        <div className="mb-4">
          <span className="cv-kicker">/ WIN RATE TREND</span>
          <h3 className="mt-0.5 font-display text-xl font-bold uppercase tracking-tight text-ink">
            Tỷ lệ Thắng (%) qua các mùa
          </h3>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="2 4"
                vertical={false}
                stroke="var(--cv-chart-grid)"
              />
              <XAxis
                dataKey="season"
                tick={{ fill: 'var(--cv-text-muted)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--cv-border)' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                unit="%"
                tick={{ fill: 'var(--cv-text-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value: number) => [`${value}%`, 'Tỷ lệ thắng']}
                contentStyle={{
                  backgroundColor: 'var(--cv-bg-surface)',
                  border: '1px solid var(--cv-border-strong)',
                  borderRadius: '0.375rem',
                  fontSize: '12px',
                  color: 'var(--cv-text-primary)',
                }}
              />
              <Line
                type="monotone"
                dataKey="winRate"
                name="Tỷ lệ thắng"
                stroke="var(--cv-chart-winrate)"
                strokeWidth={2.25}
                dot={{
                  r: 4,
                  fill: 'var(--cv-bg-surface)',
                  stroke: 'var(--cv-chart-winrate)',
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Goal Difference Chart */}
      <div className="cv-card p-5">
        <div className="mb-4">
          <span className="cv-kicker">/ GOAL DIFFERENCE</span>
          <h3 className="mt-0.5 font-display text-xl font-bold uppercase tracking-tight text-ink">
            Hiệu số Bàn thắng bại (GD)
          </h3>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="2 4"
                vertical={false}
                stroke="var(--cv-chart-grid)"
              />
              <XAxis
                dataKey="season"
                tick={{ fill: 'var(--cv-text-muted)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--cv-border)' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: 'var(--cv-text-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine y={0} stroke="var(--cv-border-strong)" />
              <Tooltip
                formatter={(value: number) => [
                  value > 0 ? `+${value}` : `${value}`,
                  'Hiệu số (GD)',
                ]}
                contentStyle={{
                  backgroundColor: 'var(--cv-bg-surface)',
                  border: '1px solid var(--cv-border-strong)',
                  borderRadius: '0.375rem',
                  fontSize: '12px',
                  color: 'var(--cv-text-primary)',
                }}
              />
              <Bar dataKey="goalDiff" name="Hiệu số" radius={[2, 2, 0, 0]}>
                {data.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={
                      entry.goalDiff >= 0
                        ? 'var(--cv-chart-gd-pos)'
                        : 'var(--cv-chart-gd-neg)'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
