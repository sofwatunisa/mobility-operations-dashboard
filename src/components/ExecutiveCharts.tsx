import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from 'recharts';
import type {
  BranchPoint,
  MonthlyTrendPoint,
  ServiceLinePoint,
  VehicleUtilPoint,
} from '../utils/analytics';
import { formatIdrCompact } from '../utils/analytics';

interface ExecutiveChartsProps {
  monthlyTrend: MonthlyTrendPoint[];
  serviceBreakdown: ServiceLinePoint[];
  branchBreakdown: BranchPoint[];
  vehicleUtilization: VehicleUtilPoint[];
  totalRevenue: number;
}

function WarmTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    payload?: Record<string, unknown>;
  }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-[#FAF9F6] border border-[#DDD7CC] rounded-[10px] px-3 py-2.5 shadow-md text-[12px]">
      {label && (
        <div className="font-semibold text-[#1C1917] mb-1 border-b border-[#E5E0D8] pb-1">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#6B665F]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || '#2D5A47' }}
              />
              {entry.name}
            </span>
            <span className="font-mono-num font-semibold text-[#1C1917]">
              {typeof entry.value === 'number'
                ? entry.value.toLocaleString('en-US')
                : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ExecutiveCharts({
  monthlyTrend,
  serviceBreakdown,
  branchBreakdown,
  vehicleUtilization,
  totalRevenue,
}: ExecutiveChartsProps) {
  return (
    <section aria-label="Executive Data Visualizations" className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      {/* 1. Line/Area Chart: Monthly Revenue & Booking Trends (2025-2026) */}
      <div className="editorial-card p-5 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1C1917]">
              Monthly Revenue &amp; Booking Trends (2025–2026)
            </h2>
            <p className="text-[12px] text-[#6B665F]">
              Revenue in IDR Millions with monthly order volume
            </p>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#EEF2EF] text-[#2D5A47] shrink-0">
            24-Mo Series
          </span>
        </div>

        <div className="h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={monthlyTrend}
              margin={{ top: 14, right: 16, left: 4, bottom: 8 }}
            >
              <defs>
                <linearGradient id="sageRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2D5A47" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#2D5A47" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" vertical={false} />
              <XAxis
                dataKey="monthLabel"
                tick={{ fill: '#6B665F', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#E5E0D8' }}
                interval="preserveStartEnd"
                minTickGap={24}
              />
              <YAxis
                tick={{ fill: '#6B665F', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}M`}
                width={48}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const pt = payload[0].payload as MonthlyTrendPoint;
                  return (
                    <div className="bg-[#FAF9F6] border border-[#DDD7CC] rounded-[10px] px-3 py-2.5 shadow-md text-[12px]">
                      <div className="font-semibold text-[#1C1917] mb-1.5 border-b border-[#E5E0D8] pb-1">
                        {label}
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between gap-5">
                          <span className="text-[#6B665F]">Revenue:</span>
                          <span className="font-mono-num font-semibold text-[#2D5A47]">
                            {formatIdrCompact(pt.revenueRaw)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-5">
                          <span className="text-[#6B665F]">Bookings:</span>
                          <span className="font-mono-num font-semibold text-[#1C1917]">
                            {pt.bookings} orders
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="revenueM"
                name="Revenue (M IDR)"
                stroke="#2D5A47"
                strokeWidth={2.25}
                fill="url(#sageRevenueGrad)"
                dot={{ r: 3, fill: '#2D5A47', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                activeDot={{ r: 5, fill: '#C86D44', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Donut Chart: Revenue Composition by Service Line */}
      <div className="editorial-card p-5 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1C1917]">
              Revenue Composition by Service Line
            </h2>
            <p className="text-[12px] text-[#6B665F]">
              Share of total billing across 4 mobility business units
            </p>
          </div>
        </div>

        <div className="h-[270px] w-full flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-[56%] h-[220px] sm:h-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={serviceBreakdown}
                  dataKey="revenue"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="58%"
                  outerRadius="82%"
                  paddingAngle={2.5}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                >
                  {serviceBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as ServiceLinePoint;
                    return (
                      <div className="bg-[#FAF9F6] border border-[#DDD7CC] rounded-[10px] px-3 py-2 shadow-md text-[12px]">
                        <div className="font-semibold text-[#1C1917]">{item.name}</div>
                        <div className="font-mono-num text-[#2D5A47] font-semibold mt-0.5">
                          {formatIdrCompact(item.revenue)} ({item.sharePct}%)
                        </div>
                        <div className="text-[#6B665F] text-[11px]">
                          {item.bookings} orders
                        </div>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Cleanly centered total label inside ring */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[#6B665F]">
                Total
              </span>
              <span className="text-[15px] font-bold text-[#1C1917] tabular-nums leading-tight mt-0.5">
                {formatIdrCompact(totalRevenue)}
              </span>
            </div>
          </div>

          {/* Neat side legend with percentages */}
          <div className="w-full sm:w-[44%] space-y-2.5 pr-1">
            {serviceBreakdown.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2 text-[12px] py-1 border-b border-[#F2EFE9] last:border-b-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[#1C1917] font-medium truncate">
                    {item.name}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono-num font-semibold text-[#1C1917]">
                    {item.sharePct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Column Chart: Total Bookings & Revenue by Branch */}
      <div className="editorial-card p-5 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1C1917]">
              Total Bookings &amp; Revenue by Branch
            </h2>
            <p className="text-[12px] text-[#6B665F]">
              Regional revenue in IDR Billions with order count labels
            </p>
          </div>
        </div>

        <div className="h-[265px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={branchBreakdown}
              margin={{ top: 24, right: 16, left: 4, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" vertical={false} />
              <XAxis
                dataKey="branch"
                tick={{ fill: '#6B665F', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#E5E0D8' }}
              />
              <YAxis
                tick={{ fill: '#6B665F', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}B`}
                width={42}
              />
              <Tooltip
                cursor={{ fill: '#EFECE6', opacity: 0.6 }}
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const b = payload[0].payload as BranchPoint;
                  return (
                    <div className="bg-[#FAF9F6] border border-[#DDD7CC] rounded-[10px] px-3 py-2.5 shadow-md text-[12px]">
                      <div className="font-semibold text-[#1C1917] mb-1 border-b border-[#E5E0D8] pb-1">
                        {label} Branch
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between gap-4">
                          <span className="text-[#6B665F]">Revenue:</span>
                          <span className="font-mono-num font-semibold text-[#2D5A47]">
                            {formatIdrCompact(b.revenue)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-[#6B665F]">Bookings:</span>
                          <span className="font-mono-num font-semibold text-[#1C1917]">
                            {b.bookings} orders
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-[#6B665F]">SLA On-Time:</span>
                          <span className="font-mono-num font-semibold text-[#1C1917]">
                            {b.slaRate}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="revenueB"
                name="Revenue (B IDR)"
                fill="#2D5A47"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
              >
                <LabelList
                  dataKey="revenueB"
                  position="top"
                  formatter={(v: unknown) => `${v}B`}
                  style={{ fill: '#1C1917', fontSize: 11, fontWeight: 600 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Column Chart: Fleet Utilization (%) by Vehicle Category */}
      <div className="editorial-card p-5 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1C1917]">
              Fleet Utilization (%) by Vehicle Category
            </h2>
            <p className="text-[12px] text-[#6B665F]">
              Average asset deployment rate across vehicle classes
            </p>
          </div>
        </div>

        <div className="h-[265px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={vehicleUtilization}
              margin={{ top: 24, right: 16, left: 4, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" vertical={false} />
              <XAxis
                dataKey="category"
                tick={{ fill: '#6B665F', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#E5E0D8' }}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#6B665F', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}%`}
                width={42}
              />
              <Tooltip
                cursor={{ fill: '#EFECE6', opacity: 0.6 }}
                content={<WarmTooltip />}
              />
              <Bar
                dataKey="utilization"
                name="Utilization (%)"
                fill="#C86D44"
                radius={[6, 6, 0, 0]}
                maxBarSize={54}
              >
                <LabelList
                  dataKey="utilization"
                  position="top"
                  formatter={(v: unknown) => `${v}%`}
                  style={{ fill: '#1C1917', fontSize: 11, fontWeight: 600 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
