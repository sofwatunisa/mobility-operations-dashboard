import {
  BRANCHES,
  SERVICE_LINES,
  VEHICLE_CATEGORIES,
} from '../data/mobilityData';
import type {
  KpiSummary,
  MobilityRecord,
  SlicerFilters,
} from '../types/dashboard';

export function formatIdrCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(2)} B`;
  }
  if (abs >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1)} M`;
  }
  if (abs >= 1_000) {
    return `Rp ${(value / 1_000).toFixed(0)} K`;
  }
  return `Rp ${value.toLocaleString('en-US')}`;
}

export function formatIdrFull(value: number): string {
  return `Rp ${Math.round(value).toLocaleString('en-US')}`;
}

export function filterRecords(
  records: MobilityRecord[],
  filters: SlicerFilters
): MobilityRecord[] {
  return records.filter((r) => {
    if (
      filters.branches.length > 0 &&
      !filters.branches.includes(r.Branch)
    ) {
      return false;
    }
    if (
      filters.serviceLines.length > 0 &&
      !filters.serviceLines.includes(r.Service_Line)
    ) {
      return false;
    }
    if (
      filters.vehicleCategories.length > 0 &&
      !filters.vehicleCategories.includes(r.Vehicle_Category)
    ) {
      return false;
    }
    if (
      filters.orderStatuses.length > 0 &&
      !filters.orderStatuses.includes(r.Order_Status)
    ) {
      return false;
    }
    return true;
  });
}

export function computeKpis(records: MobilityRecord[]): KpiSummary {
  const count = records.length;
  if (count === 0) {
    return {
      totalRevenue: 0,
      totalBookings: 0,
      avgUtilization: 0,
      onTimeSlaRate: 0,
      avgRevenuePerOrder: 0,
      grossProfitMargin: 0,
      cancellationRate: 0,
      activeFleetUnits: 0,
      totalOperatingCost: 0,
      grossProfit: 0,
    };
  }

  let totalRevenue = 0;
  let totalOperatingCost = 0;
  let totalUtil = 0;
  let onTimeCount = 0;
  let slaEligibleCount = 0;
  let cancelledCount = 0;
  let activeFleetUnits = 0;

  for (const r of records) {
    totalRevenue += r.Revenue_IDR;
    totalOperatingCost += r.Operating_Cost_IDR;
    totalUtil += r.Utilization_Pct;
    if (r.Order_Status !== 'Cancelled') {
      slaEligibleCount++;
      if (r.SLA_OnTime === 'Yes') onTimeCount++;
      activeFleetUnits += r.Units_Booked;
    } else {
      cancelledCount++;
    }
  }

  const grossProfit = totalRevenue - totalOperatingCost;
  const grossProfitMargin =
    totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
  const avgUtilization = totalUtil / count;
  const onTimeSlaRate =
    slaEligibleCount > 0 ? (onTimeCount / slaEligibleCount) * 100 : 0;
  const avgRevenuePerOrder = totalRevenue / count;
  const cancellationRate = (cancelledCount / count) * 100;

  return {
    totalRevenue,
    totalBookings: count,
    avgUtilization,
    onTimeSlaRate,
    avgRevenuePerOrder,
    grossProfitMargin,
    cancellationRate,
    activeFleetUnits,
    totalOperatingCost,
    grossProfit,
  };
}

export interface MonthlyTrendPoint {
  monthSort: string;
  monthLabel: string;
  revenueM: number;
  revenueRaw: number;
  costM: number;
  profitM: number;
  bookings: number;
  units: number;
  utilization: number;
  slaRate: number;
}

export function buildMonthlyTrend(
  records: MobilityRecord[]
): MonthlyTrendPoint[] {
  const map = new Map<
    string,
    {
      monthLabel: string;
      revenue: number;
      cost: number;
      bookings: number;
      units: number;
      utilSum: number;
      slaYes: number;
      slaTotal: number;
    }
  >();

  for (const r of records) {
    const existing = map.get(r.Month_Sort) ?? {
      monthLabel: r.Month_Year,
      revenue: 0,
      cost: 0,
      bookings: 0,
      units: 0,
      utilSum: 0,
      slaYes: 0,
      slaTotal: 0,
    };
    existing.revenue += r.Revenue_IDR;
    existing.cost += r.Operating_Cost_IDR;
    existing.bookings += 1;
    existing.units += r.Units_Booked;
    existing.utilSum += r.Utilization_Pct;
    if (r.Order_Status !== 'Cancelled') {
      existing.slaTotal += 1;
      if (r.SLA_OnTime === 'Yes') existing.slaYes += 1;
    }
    map.set(r.Month_Sort, existing);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthSort, d]) => ({
      monthSort,
      monthLabel: d.monthLabel,
      revenueM: Number((d.revenue / 1_000_000).toFixed(1)),
      revenueRaw: d.revenue,
      costM: Number((d.cost / 1_000_000).toFixed(1)),
      profitM: Number(((d.revenue - d.cost) / 1_000_000).toFixed(1)),
      bookings: d.bookings,
      units: d.units,
      utilization: Number((d.utilSum / d.bookings).toFixed(1)),
      slaRate:
        d.slaTotal > 0 ? Number(((d.slaYes / d.slaTotal) * 100).toFixed(1)) : 0,
    }));
}

export interface ServiceLinePoint {
  name: string;
  revenue: number;
  revenueB: number;
  bookings: number;
  sharePct: number;
  cancellationRate: number;
  profitMargin: number;
  color: string;
}

const SERVICE_COLORS = ['#2D5A47', '#C86D44', '#D4A359', '#8C857B'];

export function buildServiceLineBreakdown(
  records: MobilityRecord[]
): ServiceLinePoint[] {
  const totalRev = records.reduce((s, r) => s + r.Revenue_IDR, 0);

  return SERVICE_LINES.map((sl, idx) => {
    const subset = records.filter((r) => r.Service_Line === sl);
    const revenue = subset.reduce((s, r) => s + r.Revenue_IDR, 0);
    const cost = subset.reduce((s, r) => s + r.Operating_Cost_IDR, 0);
    const cancelled = subset.filter((r) => r.Order_Status === 'Cancelled').length;
    return {
      name: sl,
      revenue,
      revenueB: Number((revenue / 1_000_000_000).toFixed(2)),
      bookings: subset.length,
      sharePct: totalRev > 0 ? Number(((revenue / totalRev) * 100).toFixed(1)) : 0,
      cancellationRate:
        subset.length > 0
          ? Number(((cancelled / subset.length) * 100).toFixed(1))
          : 0,
      profitMargin:
        revenue > 0 ? Number((((revenue - cost) / revenue) * 100).toFixed(1)) : 0,
      color: SERVICE_COLORS[idx % SERVICE_COLORS.length],
    };
  }).filter((item) => item.bookings > 0 || records.length === 0);
}

export interface BranchPoint {
  branch: string;
  bookings: number;
  revenue: number;
  revenueB: number;
  units: number;
  utilization: number;
  slaRate: number;
}

export function buildBranchBreakdown(records: MobilityRecord[]): BranchPoint[] {
  return BRANCHES.map((branch) => {
    const subset = records.filter((r) => r.Branch === branch);
    const revenue = subset.reduce((s, r) => s + r.Revenue_IDR, 0);
    const units = subset.reduce((s, r) => s + r.Units_Booked, 0);
    const utilAvg =
      subset.length > 0
        ? subset.reduce((s, r) => s + r.Utilization_Pct, 0) / subset.length
        : 0;
    const eligible = subset.filter((r) => r.Order_Status !== 'Cancelled');
    const slaYes = eligible.filter((r) => r.SLA_OnTime === 'Yes').length;

    return {
      branch,
      bookings: subset.length,
      revenue,
      revenueB: Number((revenue / 1_000_000_000).toFixed(2)),
      units,
      utilization: Number(utilAvg.toFixed(1)),
      slaRate:
        eligible.length > 0
          ? Number(((slaYes / eligible.length) * 100).toFixed(1))
          : 0,
    };
  })
    .filter((b) => b.bookings > 0)
    .sort((a, b) => b.revenue - a.revenue);
}

export interface VehicleUtilPoint {
  category: string;
  utilization: number;
  bookings: number;
  units: number;
  revenueB: number;
  slaRate: number;
}

export function buildVehicleUtilization(
  records: MobilityRecord[]
): VehicleUtilPoint[] {
  return VEHICLE_CATEGORIES.map((category) => {
    const subset = records.filter((r) => r.Vehicle_Category === category);
    const utilAvg =
      subset.length > 0
        ? subset.reduce((s, r) => s + r.Utilization_Pct, 0) / subset.length
        : 0;
    const revenue = subset.reduce((s, r) => s + r.Revenue_IDR, 0);
    const units = subset.reduce((s, r) => s + r.Units_Booked, 0);
    const eligible = subset.filter((r) => r.Order_Status !== 'Cancelled');
    const slaYes = eligible.filter((r) => r.SLA_OnTime === 'Yes').length;

    return {
      category,
      utilization: Number(utilAvg.toFixed(1)),
      bookings: subset.length,
      units,
      revenueB: Number((revenue / 1_000_000_000).toFixed(2)),
      slaRate:
        eligible.length > 0
          ? Number(((slaYes / eligible.length) * 100).toFixed(1))
          : 0,
    };
  }).filter((v) => v.bookings > 0);
}

export function exportRecordsToCsv(records: MobilityRecord[], filename: string) {
  const headers = [
    'Order_ID',
    'Date',
    'Month_Year',
    'Branch',
    'Service_Line',
    'Vehicle_Category',
    'Units_Booked',
    'Revenue_IDR',
    'Operating_Cost_IDR',
    'Utilization_Pct',
    'SLA_OnTime',
    'Order_Status',
  ];

  const rows = records.map((r) =>
    [
      r.Order_ID,
      r.Date,
      r.Month_Year,
      r.Branch,
      r.Service_Line,
      r.Vehicle_Category,
      r.Units_Booked,
      r.Revenue_IDR,
      r.Operating_Cost_IDR,
      r.Utilization_Pct,
      r.SLA_OnTime,
      r.Order_Status,
    ]
      .map((val) => `"${String(val).replace(/"/g, '""')}"`)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
