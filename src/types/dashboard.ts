export type Branch =
  | 'Jakarta'
  | 'Surabaya'
  | 'Bandung'
  | 'Medan'
  | 'Semarang'
  | 'Makassar';

export type ServiceLine =
  | 'Corporate Rental'
  | 'Logistics Fleet'
  | 'Daily Charter'
  | 'Driver Services';

export type VehicleCategory = 'MPV' | 'SUV' | 'Box Truck' | 'Minibus';

export type OrderStatus = 'Completed' | 'Active' | 'Scheduled' | 'Cancelled';

export type SheetId =
  | 'executive'
  | 'sales-trend'
  | 'fleet-sla'
  | 'raw-data'
  | 'insights';

export interface MobilityRecord {
  Order_ID: string;
  Date: string; // YYYY-MM-DD
  Month_Year: string; // e.g. "Jan 2025"
  Month_Sort: string; // e.g. "2025-01"
  Branch: Branch;
  Service_Line: ServiceLine;
  Vehicle_Category: VehicleCategory;
  Units_Booked: number;
  Revenue_IDR: number;
  Operating_Cost_IDR: number;
  Utilization_Pct: number;
  SLA_OnTime: 'Yes' | 'No';
  Order_Status: OrderStatus;
}

export interface SlicerFilters {
  branches: Branch[];
  serviceLines: ServiceLine[];
  vehicleCategories: VehicleCategory[];
  orderStatuses: OrderStatus[];
}

export interface KpiSummary {
  totalRevenue: number;
  totalBookings: number;
  avgUtilization: number;
  onTimeSlaRate: number;
  avgRevenuePerOrder: number;
  grossProfitMargin: number;
  cancellationRate: number;
  activeFleetUnits: number;
  totalOperatingCost: number;
  grossProfit: number;
}
