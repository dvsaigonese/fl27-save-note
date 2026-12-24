import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import type { BalChartPoint } from '../../types';

interface BalChartsProps {
  data: BalChartPoint[];
}

export function BalCharts({ data }: BalChartsProps) {
  if (data.length === 0) {
    return null;
  }

  const ovrs = data.map((d) => d.ovr).filter((v) => v > 0);
  const minOvr = ovrs.length > 0 ? Math.max(50, Math.min(...ovrs) - 5) : 60;
  const maxOvr = ovrs.length > 0 ? Math.min(99, Math.max(...ovrs) + 4) : 99;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {/* OVR Progression */}
      <div className="cv-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-ink">
              <TrendingUp className="h-4 w-4 text-accent" />
              Biểu đồ phát triển OVR qua các mùa
            </h3>
            <p className="text-xs text-ink-muted">
              Theo dõi đà tăng trưởng chỉ số tổng quát cuối mỗi mùa
            </p>
          </div>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="cvOvrFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--cv-chart-ovr)"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--cv-chart-ovr)"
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
                domain={[minOvr, maxOvr]}
                tick={{ fill: 'var(--cv-text-secondary)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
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
                dataKey="ovr"
                name="OVR cuối mùa"
                stroke="var(--cv-chart-ovr)"
                strokeWidth={2.5}
                fill="url(#cvOvrFill)"
                dot={{ r: 4, fill: 'var(--cv-chart-ovr)' }}
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Goals & Assists */}
      <div className="cv-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-ink">
              <BarChart3 className="h-4 w-4 text-info" />
              Đóng góp Bàn thắng & Kiến tạo (G/A)
            </h3>
            <p className="text-xs text-ink-muted">
              So sánh hiệu suất tấn công giữa các mùa giải
            </p>
          </div>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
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
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--cv-bg-elevated)',
                  border: '1px solid var(--cv-border-strong)',
                  borderRadius: '0.6rem',
                  fontSize: '12px',
                  color: 'var(--cv-text-primary)',
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '11px', color: 'var(--cv-text-secondary)' }}
              />
              <Bar
                dataKey="goals"
                name="Bàn thắng"
                fill="var(--cv-chart-goals)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="assists"
                name="Kiến tạo"
                fill="var(--cv-chart-assists)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
