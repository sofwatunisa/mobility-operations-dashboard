import { Award, CalendarRange, ShieldCheck, Compass } from 'lucide-react';
import type { KpiSummary, MobilityRecord } from '../../types/dashboard';
import {
  buildBranchBreakdown,
  buildMonthlyTrend,
  buildServiceLineBreakdown,
  formatIdrCompact,
} from '../../utils/analytics';

interface InsightsSheetProps {
  records: MobilityRecord[];
  kpis: KpiSummary;
}

export function InsightsSheet({ records, kpis }: InsightsSheetProps) {
  const branches = buildBranchBreakdown(records);
  const monthly = buildMonthlyTrend(records);
  const services = buildServiceLineBreakdown(records);

  const topBranch = branches[0];
  const secondBranch = branches[1];

  const peakMonth = [...monthly].sort((a, b) => b.revenueRaw - a.revenueRaw)[0];
  const lowestCancelService = [...services].sort(
    (a, b) => a.cancellationRate - b.cancellationRate
  )[0];
  const highestCancelService = [...services].sort(
    (a, b) => b.cancellationRate - a.cancellationRate
  )[0];

  const cards = [
    {
      title: 'Top-Performing Branch Concentration',
      tag: 'Regional Revenue',
      icon: Award,
      metric: topBranch ? `${topBranch.branch} (${formatIdrCompact(topBranch.revenue)})` : 'N/A',
      summary: topBranch
        ? `${topBranch.branch} leads all regions with ${topBranch.bookings} bookings and ${topBranch.slaRate}% SLA compliance${
            secondBranch
              ? `, followed by ${secondBranch.branch} at ${formatIdrCompact(secondBranch.revenue)}.`
              : '.'
          }`
        : 'Adjust slicers to view branch performance.',
      recommendation:
        'Prioritize preventive maintenance capacity and standby MPV/Box Truck inventory in top-tier hubs to protect SLA compliance above 94%.',
    },
    {
      title: 'Peak Booking & Revenue Seasonality',
      tag: 'Demand Curve',
      icon: CalendarRange,
      metric: peakMonth ? `${peakMonth.monthLabel} (${formatIdrCompact(peakMonth.revenueRaw)})` : 'N/A',
      summary: peakMonth
        ? `${peakMonth.monthLabel} recorded the highest monthly billing (${peakMonth.bookings} orders, ${peakMonth.utilization}% avg utilization) within the active filter scope.`
        : 'Adjust slicers to inspect monthly seasonality.',
      recommendation:
        'Introduce tiered surge pricing and early-bird corporate contract lock-ins 45 days ahead of Q2 and Q4 peak windows.',
    },
    {
      title: 'Lowest-Cancellation Service Line',
      tag: 'Retention & Reliability',
      icon: ShieldCheck,
      metric: lowestCancelService
        ? `${lowestCancelService.name} (${lowestCancelService.cancellationRate}% cancel)`
        : 'N/A',
      summary: lowestCancelService
        ? `${lowestCancelService.name} demonstrates the strongest booking stability with a ${lowestCancelService.cancellationRate}% cancellation rate and ${lowestCancelService.profitMargin}% gross margin${
            highestCancelService && highestCancelService.name !== lowestCancelService.name
              ? `, whereas ${highestCancelService.name} sees ${highestCancelService.cancellationRate}% cancellations.`
              : '.'
          }`
        : 'Adjust slicers to compare service line reliability.',
      recommendation:
        'Require a 25% booking deposit or automated WhatsApp confirmation 24 hours prior to dispatch for Daily Charter orders.',
    },
    {
      title: 'Fleet Utilization & Margin Optimization',
      tag: 'Strategic Action',
      icon: Compass,
      metric: `${kpis.avgUtilization.toFixed(1)}% Util • ${kpis.grossProfitMargin.toFixed(1)}% Margin`,
      summary: `Across ${kpis.totalBookings} filtered orders (${kpis.activeFleetUnits} active units), gross profit stands at ${formatIdrCompact(kpis.grossProfit)} with an average ticket of ${formatIdrCompact(kpis.avgRevenuePerOrder)}.`,
      recommendation:
        'Reallocate under-utilized Minibus units from lower-volume branches into Corporate Rental shuttle contracts to lift fleet utilization by 3–5 percentage points.',
    },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article
            key={card.title}
            className="editorial-card p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[10px] bg-[#EEF2EF] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#2D5A47]" strokeWidth={1.75} />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C86D44]">
                      {card.tag}
                    </span>
                    <h2 className="text-[15px] font-semibold text-[#1C1917] leading-snug">
                      {card.title}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="px-3 py-2 rounded-[9px] bg-[#EFECE6] border border-[#E2DDD3] inline-block">
                <span className="text-[13px] font-bold font-mono-num text-[#2D5A47]">
                  {card.metric}
                </span>
              </div>

              <p className="text-[13px] text-[#44403C] leading-relaxed">
                {card.summary}
              </p>
            </div>

            <div className="pt-3 border-t border-[#E5E0D8]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B665F] mb-1">
                Recommended Action
              </p>
              <p className="text-[12.5px] text-[#1C1917] leading-relaxed">
                {card.recommendation}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
