import { useMemo } from 'react';
import {
  Activity,
  Award,
  Flame,
  Gauge,
  Star,
  Target,
} from 'lucide-react';
import { computeBalCareerSummary } from '../../store';
import type { CareerSave } from '../../types';
import { StatCard } from '../common/StatCard';
import { BalCharts } from './BalCharts';
import { BalSeasonsTable } from './BalSeasonsTable';
import { PlayerProfileCard } from './PlayerProfileCard';
import { TransfersTimeline } from './TransfersTimeline';

interface BalDashboardProps {
  save: CareerSave;
}

export function BalDashboard({ save }: BalDashboardProps) {
  const summary = useMemo(
    () =>
      computeBalCareerSummary(save.balSeasons, save.playerProfile.currentOvr),
    [save.balSeasons, save.playerProfile.currentOvr]
  );

  return (
    <div className="space-y-6">
      <PlayerProfileCard save={save} />

      {/* Career KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Tổng số trận"
          value={summary.appearances}
          sublabel={`${summary.seasonsCount} mùa giải`}
          icon={<Activity className="h-4 w-4" />}
        />
        <StatCard
          label="Bàn thắng"
          value={summary.goals}
          sublabel={`${summary.goalsPerMatch.toFixed(2)} bàn / trận`}
          icon={<Target className="h-4 w-4" />}
          tone="info"
        />
        <StatCard
          label="Kiến tạo"
          value={summary.assists}
          sublabel={`Tổng ${summary.totalGA} G+A`}
          icon={<Flame className="h-4 w-4" />}
          tone="gold"
        />
        <StatCard
          label="Hiệu suất G+A"
          value={summary.gaPerMatch.toFixed(2)}
          sublabel="Mỗi trận đấu"
          icon={<Gauge className="h-4 w-4" />}
          tone="accent"
        />
        <StatCard
          label="Điểm TB"
          value={summary.avgRating > 0 ? summary.avgRating.toFixed(2) : '—'}
          sublabel="Trung bình sự nghiệp"
          icon={<Star className="h-4 w-4" />}
        />
        <StatCard
          label="Danh hiệu"
          value={save.trophies.length}
          sublabel={`OVR đỉnh: ${summary.peakOvr}`}
          icon={<Award className="h-4 w-4" />}
          tone="gold"
        />
      </div>

      <BalCharts data={summary.chartData} />
      <BalSeasonsTable save={save} summary={summary} />
      <TransfersTimeline save={save} />
    </div>
  );
}
