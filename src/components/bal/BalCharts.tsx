import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BalChartPoint, CareerScopeFilter } from '../../types';

interface BalChartsProps {
  data: BalChartPoint[];
  scope?: CareerScopeFilter;
}

const SCOPE_LABELS: Record<CareerScopeFilter, string> = {
  all: 'CLB + ĐTQG',
  club: 'CÂU LẠC BỘ',
  national: 'ĐỘI TUYỂN QG',
};

export function BalCharts({ data, scope = 'all' }: BalChartsProps) {
  if (data.length === 0) {
    return null;
  }

  const ovrs = data.map((d) => d.ovr).filter((v) => v > 0);
  const minOvr = ovrs.length > 0 ? Math.max(50, Math.min(...ovrs) - 5) : 60;
  const maxOvr = ovrs.length > 0 ? Math.min(99, Math.max(...ovrs) + 4) : 99;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {/* OVR Progression — Clean Editorial Line Chart */}
      <div className="cv-card p-5">
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <div>
            <span className="cv-kicker">/ OVR PROGRESSION</span>
            <h3 className="mt-0.5 font-display text-xl font-bold uppercase tracking-tight text-ink">
              Phát triển OVR qua các mùa
            </h3>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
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
                domain={[minOvr, maxOvr]}
                tick={{ fill: 'var(--cv-text-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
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
                dataKey="ovr"
                name="OVR cuối mùa"
                stroke="var(--cv-chart-ovr)"
                strokeWidth={2.25}
                dot={{
                  r: 4,
                  fill: 'var(--cv-bg-surface)',
                  stroke: 'var(--cv-chart-ovr)',
                  strokeWidth: 2,
                }}
                activeDot={{ r: 6, fill: 'var(--cv-chart-ovr)' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Goals & Assists — Crisp Editorial Bar Chart */}
      <div className="cv-card p-5">
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <div>
            <span className="cv-kicker">
              / ATTACKING OUTPUT · {SCOPE_LABELS[scope]}
            </span>
            <h3 className="mt-0.5 font-display text-xl font-bold uppercase tracking-tight text-ink">
              Bàn thắng & Kiến tạo theo mùa
            </h3>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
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
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--cv-bg-surface)',
                  border: '1px solid var(--cv-border-strong)',
                  borderRadius: '0.375rem',
                  fontSize: '12px',
                  color: 'var(--cv-text-primary)',
                }}
              />
              <Legend
                wrapperStyle={{
                  fontSize: '11px',
                  color: 'var(--cv-text-secondary)',
                }}
              />
              <Bar
                dataKey="goals"
                name="Bàn thắng"
                fill="var(--cv-chart-goals)"
                radius={[2, 2, 0, 0]}
              />
              <Bar
                dataKey="assists"
                name="Kiến tạo"
                fill="var(--cv-chart-assists)"
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
