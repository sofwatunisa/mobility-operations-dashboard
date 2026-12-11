import type {
  Branch,
  MobilityRecord,
  OrderStatus,
  ServiceLine,
  VehicleCategory,
} from '../types/dashboard';

export const BRANCHES: Branch[] = [
  'Jakarta',
  'Surabaya',
  'Bandung',
  'Medan',
  'Semarang',
  'Makassar',
];

export const SERVICE_LINES: ServiceLine[] = [
  'Corporate Rental',
  'Logistics Fleet',
  'Daily Charter',
  'Driver Services',
];

export const VEHICLE_CATEGORIES: VehicleCategory[] = [
  'MPV',
  'SUV',
  'Box Truck',
  'Minibus',
];

export const ORDER_STATUSES: OrderStatus[] = [
  'Completed',
  'Active',
  'Scheduled',
  'Cancelled',
];

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

// Deterministic PRNG (Mulberry32) for reproducible 180-record dataset
function createRng(seed: number) {
  let a = seed;
  return function next() {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted<T>(items: T[], weights: number[], rng: () => number): T {
  const total = weights.reduce((acc, w) => acc + w, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function generateMobilityDataset(): MobilityRecord[] {
  const rng = createRng(20250115);
  const records: MobilityRecord[] = [];

  // Branch weights & revenue multipliers
  const branchWeights = [0.34, 0.21, 0.16, 0.12, 0.1, 0.07];
  const branchRevFactor: Record<Branch, number> = {
    Jakarta: 1.24,
    Surabaya: 1.08,
    Bandung: 0.96,
    Medan: 0.92,
    Semarang: 0.88,
    Makassar: 0.84,
  };

  // Service line weights & base economics
  const serviceWeights = [0.38, 0.29, 0.2, 0.13];
  const serviceBaseRevPerUnit: Record<ServiceLine, number> = {
    'Corporate Rental': 22_500_000,
    'Logistics Fleet': 26_000_000,
    'Daily Charter': 14_500_000,
    'Driver Services': 11_200_000,
  };

  const serviceCostRatio: Record<ServiceLine, number> = {
    'Corporate Rental': 0.61,
    'Logistics Fleet': 0.68,
    'Daily Charter': 0.65,
    'Driver Services': 0.71,
  };

  const serviceCancelProb: Record<ServiceLine, number> = {
    'Corporate Rental': 0.025,
    'Logistics Fleet': 0.04,
    'Daily Charter': 0.085,
    'Driver Services': 0.065,
  };

  const vehicleWeightsByService: Record<ServiceLine, number[]> = {
    'Corporate Rental': [0.46, 0.36, 0.05, 0.13],
    'Logistics Fleet': [0.08, 0.04, 0.78, 0.1],
    'Daily Charter': [0.42, 0.26, 0.04, 0.28],
    'Driver Services': [0.58, 0.32, 0.02, 0.08],
  };

  const vehicleUtilBase: Record<VehicleCategory, number> = {
    MPV: 87.2,
    SUV: 83.4,
    'Box Truck': 86.1,
    Minibus: 79.8,
  };

  // Distribute 180 records across 24 months (Jan 2025 - Dec 2026)
  // Realistic seasonal peaks: Q2 Lebaran/mid-year & Q4 year-end corporate/logistics surge
  const monthlyCounts = [
    6, 6, 8, 7, 7, 8, 7, 7, 8, 8, 9, 10, // 2025: 90 records
    6, 7, 8, 7, 8, 8, 7, 8, 7, 8, 8, 8, // 2026: 90 records
  ];

  let seq = 1;

  for (let mIdx = 0; mIdx < 24; mIdx++) {
    const year = mIdx < 12 ? 2025 : 2026;
    const monthNum = (mIdx % 12) + 1;
    const monthStr = String(monthNum).padStart(2, '0');
    const monthYear = `${MONTHS_SHORT[monthNum - 1]} ${year}`;
    const monthSort = `${year}-${monthStr}`;
    const count = monthlyCounts[mIdx];

    // Growth trend from 2025 to 2026
    const growthMultiplier = 1 + mIdx * 0.009;

    for (let i = 0; i < count; i++) {
      const day = Math.min(28, Math.max(1, Math.floor(rng() * 28) + 1));
      const dayStr = String(day).padStart(2, '0');
      const dateStr = `${year}-${monthStr}-${dayStr}`;

      const branch = pickWeighted(BRANCHES, branchWeights, rng);
      const serviceLine = pickWeighted(SERVICE_LINES, serviceWeights, rng);
      const vehicleCategory = pickWeighted(
        VEHICLE_CATEGORIES,
        vehicleWeightsByService[serviceLine],
        rng
      );

      // Units booked: 1 to 7 depending on service line
      const maxUnits =
        serviceLine === 'Corporate Rental'
          ? 7
          : serviceLine === 'Logistics Fleet'
            ? 6
            : 4;
      const unitsBooked = Math.max(1, Math.floor(rng() * maxUnits) + 1);

      // Determine Order Status based on timeline & cancellation probability
      const cancelRoll = rng();
      let orderStatus: OrderStatus;
      if (cancelRoll < serviceCancelProb[serviceLine]) {
        orderStatus = 'Cancelled';
      } else if (mIdx < 20) {
        orderStatus = rng() < 0.94 ? 'Completed' : 'Active';
      } else if (mIdx < 23) {
        orderStatus = rng() < 0.58 ? 'Completed' : 'Active';
      } else {
        const r = rng();
        orderStatus = r < 0.35 ? 'Active' : r < 0.85 ? 'Scheduled' : 'Completed';
      }

      // Revenue & Cost calculation
      const variance = 0.84 + rng() * 0.34;
      const rawRev =
        unitsBooked *
        serviceBaseRevPerUnit[serviceLine] *
        branchRevFactor[branch] *
        growthMultiplier *
        variance;

      // Cancelled orders realize 15% cancellation fee or 0; keep realistic partial/forfeited fee
      const revenueIdr =
        Math.round(
          (orderStatus === 'Cancelled' ? rawRev * 0.15 : rawRev) / 100_000
        ) * 100_000;

      const costNoise = 0.93 + rng() * 0.14;
      const operatingCostIdr =
        Math.round(
          (revenueIdr * serviceCostRatio[serviceLine] * costNoise) / 100_000
        ) * 100_000;

      // Utilization %
      const utilJitter = (rng() - 0.48) * 11;
      const utilizationPct = Number(
        Math.min(
          98.5,
          Math.max(
            62.0,
            vehicleUtilBase[vehicleCategory] +
              (branch === 'Jakarta' ? 2.4 : branch === 'Makassar' ? -2.1 : 0) +
              utilJitter
          )
        ).toFixed(1)
      );

      // SLA On-Time
      const slaThreshold =
        branch === 'Jakarta' || branch === 'Surabaya' ? 0.95 : 0.92;
      const slaOnTime: 'Yes' | 'No' =
        orderStatus === 'Cancelled'
          ? 'No'
          : rng() < slaThreshold
            ? 'Yes'
            : 'No';

      const orderId = `MOB-${String(year).slice(2)}${monthStr}-${String(seq).padStart(3, '0')}`;
      seq++;

      records.push({
        Order_ID: orderId,
        Date: dateStr,
        Month_Year: monthYear,
        Month_Sort: monthSort,
        Branch: branch,
        Service_Line: serviceLine,
        Vehicle_Category: vehicleCategory,
        Units_Booked: unitsBooked,
        Revenue_IDR: revenueIdr,
        Operating_Cost_IDR: operatingCostIdr,
        Utilization_Pct: utilizationPct,
        SLA_OnTime: slaOnTime,
        Order_Status: orderStatus,
      });
    }
  }

  return records;
}

export const MOBILITY_DATASET: MobilityRecord[] = generateMobilityDataset();
