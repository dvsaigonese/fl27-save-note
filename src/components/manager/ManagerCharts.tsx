import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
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
          <h3 className="flex items-center gap-2 font-display text-sm font-bold text-ink">
            <TrendingUp className="h-4 w-4 text-accent" />
            Biểu đồ Tỷ lệ Thắng (%) qua các mùa
          </h3>
          <p className="text-xs text-ink-muted">
            Hiệu suất cầm quân tổng thể trên mọi đấu trường
          </p>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="cvWinRateFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--cv-chart-winrate)"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--cv-chart-winrate)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--cv-chart-grid)"
              />
              <XAxis
                dataKey="season"
                tick={{ fill: 'var(--cv-text-secondary)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--cv-border)' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                unit="%"
                tick={{ fill: 'var(--cv-text-secondary)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value: number) => [`${value}%`, 'Tỷ lệ thắng']}
                contentStyle={{
                  backgroundColor: 'var(--cv-bg-elevated)',
                  border: '1px solid var(--cv-border-strong)',
                  borderRadius: '0.6rem',
                  fontSize: '12px',
                  color: 'var(--cv-text-primary)',
                }}
              />
              <Area
                type="monotone"
                dataKey="winRate"
                name="Tỷ lệ thắng"
                stroke="var(--cv-chart-winrate)"
                strokeWidth={2.5}
                fill="url(#cvWinRateFill)"
                dot={{ r: 4, fill: 'var(--cv-chart-winrate)' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Goal Difference Chart */}
      <div className="cv-card p-5">
        <div className="mb-4">
          <h3 className="flex items-center gap-2 font-display text-sm font-bold text-ink">
            <BarChart3 className="h-4 w-4 text-info" />
            Biểu đồ Hiệu số Bàn thắng bại (GD)
          </h3>
          <p className="text-xs text-ink-muted">
            Chênh lệch Bàn thắng - Bàn thua mỗi mùa
          </p>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--cv-chart-grid)"
              />
              <XAxis
                dataKey="season"
                tick={{ fill: 'var(--cv-text-secondary)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--cv-border)' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: 'var(--cv-text-secondary)', fontSize: 11 }}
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
                  backgroundColor: 'var(--cv-bg-elevated)',
                  border: '1px solid var(--cv-border-strong)',
                  borderRadius: '0.6rem',
                  fontSize: '12px',
                  color: 'var(--cv-text-primary)',
                }}
              />
              <Bar dataKey="goalDiff" name="Hiệu số" radius={[4, 4, 0, 0]}>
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
