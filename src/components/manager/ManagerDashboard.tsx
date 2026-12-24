import { useMemo } from 'react';
import {
  Activity,
  Award,
  Gauge,
  Percent,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { computeManagerCareerSummary } from '../../store';
import type { CareerSave } from '../../types';
import { TransfersTimeline } from '../bal/TransfersTimeline';
import { StatCard } from '../common/StatCard';
import { ManagerCharts } from './ManagerCharts';
import { ManagerProfileCard } from './ManagerProfileCard';
import { ManagerSeasonsTable } from './ManagerSeasonsTable';

interface ManagerDashboardProps {
  save: CareerSave;
}

export function ManagerDashboard({ save }: ManagerDashboardProps) {
  const summary = useMemo(
    () => computeManagerCareerSummary(save.managerSeasons),
    [save.managerSeasons]
  );

  return (
    <div className="space-y-6">
      <ManagerProfileCard save={save} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Tổng số trận"
          value={summary.played}
          sublabel={`${summary.seasonsCount} mùa giải`}
          icon={<Activity className="h-4 w-4" />}
        />
        <StatCard
          label="Thắng / Hòa / Bại"
          value={`${summary.wins}-${summary.draws}-${summary.losses}`}
          sublabel="Thành tích tổng"
          icon={<ShieldCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Tỷ lệ thắng"
          value={`${summary.winRate.toFixed(1)}%`}
          sublabel={`${summary.pointsPerGame.toFixed(2)} điểm / trận`}
          icon={<Percent className="h-4 w-4" />}
          tone="accent"
        />
        <StatCard
          label="Bàn thắng / Thua"
          value={`${summary.goalsFor}:${summary.goalsAgainst}`}
          sublabel="Tổng bàn ghi & thủng lưới"
          icon={<Gauge className="h-4 w-4" />}
        />
        <StatCard
          label="Hiệu số (GD)"
          value={`${summary.goalDiff >= 0 ? '+' : ''}${summary.goalDiff}`}
          sublabel="Tổng hiệu số sự nghiệp"
          icon={<TrendingUp className="h-4 w-4" />}
          tone={summary.goalDiff >= 0 ? 'info' : 'danger'}
        />
        <StatCard
          label="Danh hiệu"
          value={save.trophies.length}
          sublabel="Tổng cúp đã đoạt"
          icon={<Award className="h-4 w-4" />}
          tone="gold"
        />
      </div>

      <ManagerCharts data={summary.chartData} />
      <ManagerSeasonsTable save={save} summary={summary} />
      <TransfersTimeline save={save} showTransfers={false} />
    </div>
  );
}
