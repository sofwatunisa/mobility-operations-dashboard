import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from 'recharts';
import { ORDER_STATUSES } from '../../data/mobilityData';
import type { MobilityRecord } from '../../types/dashboard';
import {
  buildBranchBreakdown,
  buildVehicleUtilization,
} from '../../utils/analytics';

interface FleetSlaSheetProps {
  records: MobilityRecord[];
}

export function FleetSlaSheet({ records }: FleetSlaSheetProps) {
  const branchBreakdown = buildBranchBreakdown(records);
  const vehicleUtil = buildVehicleUtilization(records);

  const statusCounts = ORDER_STATUSES.map((status) => {
    const count = records.filter((r) => r.Order_Status === status).length;
    const pct = records.length > 0 ? ((count / records.length) * 100).toFixed(1) : '0.0';
    return { status, count, pct };
  });

  return (
    <div className="space-y-4">
      {/* Order Status Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statusCounts.map((s) => (
          <div key={s.status} className="editorial-card p-4">
            <p className="text-[12px] font-medium text-[#6B665F]">
              Status: {s.status}
            </p>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-[22px] font-bold text-[#1C1917] tabular-nums">
                {s.count}
              </span>
              <span className="text-[12px] font-mono-num font-semibold text-[#2D5A47]">
                {s.pct}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* SLA On-Time Rate by Branch */}
        <div className="editorial-card p-5">
          <div className="mb-4">
            <h2 className="text-[15px] font-semibold text-[#1C1917]">
              On-Time SLA Compliance (%) by Branch
            </h2>
            <p className="text-[12px] text-[#6B665F]">
              Percentage of non-cancelled dispatches meeting SLA target
            </p>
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
                  domain={[0, 100]}
                  tick={{ fill: '#6B665F', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}%`}
                  width={42}
                />
                <Tooltip
                  cursor={{ fill: '#EFECE6', opacity: 0.6 }}
                  contentStyle={{
                    backgroundColor: '#FAF9F6',
                    borderColor: '#DDD7CC',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="slaRate"
                  name="On-Time SLA (%)"
                  fill="#2D5A47"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={46}
                >
                  <LabelList
                    dataKey="slaRate"
                    position="top"
                    formatter={(v: unknown) => `${v}%`}
                    style={{ fill: '#1C1917', fontSize: 11, fontWeight: 600 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fleet Units Deployed by Vehicle Category */}
        <div className="editorial-card p-5">
          <div className="mb-4">
            <h2 className="text-[15px] font-semibold text-[#1C1917]">
              Total Units Booked by Vehicle Category
            </h2>
            <p className="text-[12px] text-[#6B665F]">
              Volume of fleet assets allocated across vehicle classes
            </p>
          </div>
          <div className="h-[265px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={vehicleUtil}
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
                  tick={{ fill: '#6B665F', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                />
                <Tooltip
                  cursor={{ fill: '#EFECE6', opacity: 0.6 }}
                  contentStyle={{
                    backgroundColor: '#FAF9F6',
                    borderColor: '#DDD7CC',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="units"
                  name="Units Booked"
                  fill="#D4A359"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={52}
                >
                  <LabelList
                    dataKey="units"
                    position="top"
                    style={{ fill: '#1C1917', fontSize: 11, fontWeight: 600 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Regional Operations Matrix */}
      <div className="editorial-card p-5 overflow-x-auto">
        <div className="mb-3">
          <h2 className="text-[15px] font-semibold text-[#1C1917]">
            Branch Fleet &amp; SLA Operations Matrix
          </h2>
          <p className="text-[12px] text-[#6B665F]">
            Operational efficiency, unit volume, and SLA adherence by branch
          </p>
        </div>

        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="bg-[#EFECE6] text-[#44403C] border-y border-[#E2DDD3]">
              <th className="py-2.5 px-3 font-semibold">Branch</th>
              <th className="py-2.5 px-3 font-semibold text-right">Bookings</th>
              <th className="py-2.5 px-3 font-semibold text-right">Fleet Units</th>
              <th className="py-2.5 px-3 font-semibold text-right">Avg Utilization</th>
              <th className="py-2.5 px-3 font-semibold text-right">SLA On-Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE6]">
            {branchBreakdown.map((b) => (
              <tr key={b.branch} className="hover:bg-[#FAF9F6] transition-colors">
                <td className="py-2.5 px-3 font-medium text-[#1C1917]">{b.branch}</td>
                <td className="py-2.5 px-3 text-right font-mono-num">{b.bookings}</td>
                <td className="py-2.5 px-3 text-right font-mono-num">{b.units}</td>
                <td className="py-2.5 px-3 text-right font-mono-num font-medium text-[#C86D44]">
                  {b.utilization}%
                </td>
                <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-[#2D5A47]">
                  {b.slaRate}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
