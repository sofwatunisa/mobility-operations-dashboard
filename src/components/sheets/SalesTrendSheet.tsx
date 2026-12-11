import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { MobilityRecord } from '../../types/dashboard';
import {
  buildMonthlyTrend,
  buildServiceLineBreakdown,
  formatIdrCompact,
} from '../../utils/analytics';

interface SalesTrendSheetProps {
  records: MobilityRecord[];
}

export function SalesTrendSheet({ records }: SalesTrendSheetProps) {
  const monthlyTrend = buildMonthlyTrend(records);
  const serviceBreakdown = buildServiceLineBreakdown(records);

  const records2025 = records.filter((r) => r.Month_Sort.startsWith('2025'));
  const records2026 = records.filter((r) => r.Month_Sort.startsWith('2026'));
  const rev2025 = records2025.reduce((s, r) => s + r.Revenue_IDR, 0);
  const rev2026 = records2026.reduce((s, r) => s + r.Revenue_IDR, 0);
  const yoyGrowth = rev2025 > 0 ? ((rev2026 - rev2025) / rev2025) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* YoY Comparison Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="editorial-card p-4">
          <p className="text-[12px] font-medium text-[#6B665F]">FY 2025 Revenue</p>
          <p className="text-[22px] font-bold text-[#1C1917] tabular-nums mt-1">
            {formatIdrCompact(rev2025)}
          </p>
          <p className="text-[11px] text-[#6B665F] mt-1">
            {records2025.length} orders • Jan–Dec 2025
          </p>
        </div>

        <div className="editorial-card p-4">
          <p className="text-[12px] font-medium text-[#6B665F]">FY 2026 Revenue</p>
          <p className="text-[22px] font-bold text-[#1C1917] tabular-nums mt-1">
            {formatIdrCompact(rev2026)}
          </p>
          <p className="text-[11px] text-[#6B665F] mt-1">
            {records2026.length} orders • Jan–Dec 2026
          </p>
        </div>

        <div className="editorial-card p-4">
          <p className="text-[12px] font-medium text-[#6B665F]">YoY Revenue Growth</p>
          <p
            className={`text-[22px] font-bold tabular-nums mt-1 ${
              yoyGrowth >= 0 ? 'text-[#2D5A47]' : 'text-[#C86D44]'
            }`}
          >
            {yoyGrowth >= 0 ? '+' : ''}
            {yoyGrowth.toFixed(1)}%
          </p>
          <p className="text-[11px] text-[#6B665F] mt-1">
            2026 vs 2025 filtered comparison
          </p>
        </div>
      </div>

      {/* Revenue vs Operating Cost & Gross Profit Chart */}
      <div className="editorial-card p-5">
        <div className="mb-4">
          <h2 className="text-[15px] font-semibold text-[#1C1917]">
            Monthly Revenue, Operating Cost &amp; Gross Profit (IDR Millions)
          </h2>
          <p className="text-[12px] text-[#6B665F]">
            24-month financial trajectory across filtered mobility operations
          </p>
        </div>

        <div className="h-[310px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={monthlyTrend}
              margin={{ top: 12, right: 16, left: 4, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" vertical={false} />
              <XAxis
                dataKey="monthLabel"
                tick={{ fill: '#6B665F', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#E5E0D8' }}
                minTickGap={22}
              />
              <YAxis
                tick={{ fill: '#6B665F', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}M`}
                width={48}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FAF9F6',
                  borderColor: '#DDD7CC',
                  borderRadius: '10px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar
                dataKey="revenueM"
                name="Revenue (M)"
                fill="#2D5A47"
                radius={[4, 4, 0, 0]}
                maxBarSize={20}
              />
              <Bar
                dataKey="costM"
                name="Operating Cost (M)"
                fill="#8C857B"
                radius={[4, 4, 0, 0]}
                maxBarSize={20}
              />
              <Line
                type="monotone"
                dataKey="profitM"
                name="Gross Profit (M)"
                stroke="#C86D44"
                strokeWidth={2.25}
                dot={{ r: 3, fill: '#C86D44' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Service Line Financial Pivot Table */}
      <div className="editorial-card p-5 overflow-x-auto">
        <div className="mb-3">
          <h2 className="text-[15px] font-semibold text-[#1C1917]">
            Service Line Unit Economics Summary
          </h2>
          <p className="text-[12px] text-[#6B665F]">
            Excel-style Pivot summary of revenue share, margin, and cancellation risk
          </p>
        </div>

        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="bg-[#EFECE6] text-[#44403C] border-y border-[#E2DDD3]">
              <th className="py-2.5 px-3 font-semibold">Service Line</th>
              <th className="py-2.5 px-3 font-semibold text-right">Orders</th>
              <th className="py-2.5 px-3 font-semibold text-right">Total Revenue</th>
              <th className="py-2.5 px-3 font-semibold text-right">Revenue Share</th>
              <th className="py-2.5 px-3 font-semibold text-right">Gross Margin</th>
              <th className="py-2.5 px-3 font-semibold text-right">Cancel Rate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE6]">
            {serviceBreakdown.map((row) => (
              <tr key={row.name} className="hover:bg-[#FAF9F6] transition-colors">
                <td className="py-2.5 px-3 font-medium text-[#1C1917] flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: row.color }}
                  />
                  {row.name}
                </td>
                <td className="py-2.5 px-3 text-right font-mono-num text-[#1C1917]">
                  {row.bookings}
                </td>
                <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-[#2D5A47]">
                  {formatIdrCompact(row.revenue)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono-num text-[#1C1917]">
                  {row.sharePct}%
                </td>
                <td className="py-2.5 px-3 text-right font-mono-num text-[#1C1917]">
                  {row.profitMargin}%
                </td>
                <td className="py-2.5 px-3 text-right font-mono-num text-[#C86D44] font-medium">
                  {row.cancellationRate}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
