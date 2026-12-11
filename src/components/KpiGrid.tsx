import {
  Banknote,
  ClipboardList,
  Gauge,
  ClockCheck,
  ReceiptText,
  Percent,
  XCircle,
  CarFront,
} from 'lucide-react';
import type { KpiSummary } from '../types/dashboard';
import { formatIdrCompact } from '../utils/analytics';

interface KpiGridProps {
  kpis: KpiSummary;
}

export function KpiGrid({ kpis }: KpiGridProps) {
  const cards = [
    {
      label: 'Total Revenue',
      value: formatIdrCompact(kpis.totalRevenue),
      subtext: 'Gross recognized billing',
      icon: Banknote,
    },
    {
      label: 'Total Bookings',
      value: `${kpis.totalBookings.toLocaleString('en-US')} Orders`,
      subtext: 'Filtered transaction count',
      icon: ClipboardList,
    },
    {
      label: 'Avg Fleet Utilization',
      value: `${kpis.avgUtilization.toFixed(1)}%`,
      subtext: 'Active capacity deployment',
      icon: Gauge,
    },
    {
      label: 'On-Time SLA Rate',
      value: `${kpis.onTimeSlaRate.toFixed(1)}%`,
      subtext: 'Dispatch & arrival compliance',
      icon: ClockCheck,
    },
    {
      label: 'Avg Revenue / Order',
      value: formatIdrCompact(kpis.avgRevenuePerOrder),
      subtext: 'Mean ticket value',
      icon: ReceiptText,
    },
    {
      label: 'Gross Profit Margin',
      value: `${kpis.grossProfitMargin.toFixed(1)}%`,
      subtext: `Net ${formatIdrCompact(kpis.grossProfit)}`,
      icon: Percent,
    },
    {
      label: 'Cancellation Rate',
      value: `${kpis.cancellationRate.toFixed(1)}%`,
      subtext: 'Cancelled vs total orders',
      icon: XCircle,
    },
    {
      label: 'Active Fleet Units',
      value: `${kpis.activeFleetUnits.toLocaleString('en-US')} Units`,
      subtext: 'Non-cancelled vehicles',
      icon: CarFront,
    },
  ];

  return (
    <section aria-label="Key Performance Indicators" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="editorial-card p-4 flex items-start justify-between gap-3 transition-shadow hover:shadow-md"
          >
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-[#6B665F] truncate">
                {card.label}
              </p>
              <p className="text-[22px] font-bold text-[#1C1917] tracking-tight mt-1 tabular-nums leading-tight">
                {card.value}
              </p>
              <p className="text-[11px] text-[#6B665F] mt-1 truncate">
                {card.subtext}
              </p>
            </div>
            <div className="w-10 h-10 rounded-[10px] bg-[#EEF2EF] flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-[#2D5A47]" strokeWidth={1.75} />
            </div>
          </div>
        );
      })}
    </section>
  );
}
