import { useCallback, useEffect, useMemo, useState } from 'react';
import { FilterX } from 'lucide-react';
import { MOBILITY_DATASET } from './data/mobilityData';
import type { SheetId, SlicerFilters } from './types/dashboard';
import {
  buildBranchBreakdown,
  buildMonthlyTrend,
  buildServiceLineBreakdown,
  buildVehicleUtilization,
  computeKpis,
  filterRecords,
} from './utils/analytics';
import { TopHeader } from './components/TopHeader';
import { Sidebar } from './components/Sidebar';
import { KpiGrid } from './components/KpiGrid';
import { SlicerPanel } from './components/SlicerPanel';
import { ExecutiveCharts } from './components/ExecutiveCharts';
import { ExcelBottomBar } from './components/ExcelBottomBar';
import { SalesTrendSheet } from './components/sheets/SalesTrendSheet';
import { FleetSlaSheet } from './components/sheets/FleetSlaSheet';
import { RawDataSheet } from './components/sheets/RawDataSheet';
import { InsightsSheet } from './components/sheets/InsightsSheet';

const INITIAL_FILTERS: SlicerFilters = {
  branches: [],
  serviceLines: [],
  vehicleCategories: [],
  orderStatuses: [],
};

const SHEET_TITLES: Record<SheetId, { title: string; subtitle: string }> = {
  executive: {
    title: 'Executive Overview',
    subtitle:
      'Real-time mobility revenue, fleet utilization, SLA compliance & regional performance',
  },
  'sales-trend': {
    title: 'Sales & Revenue Trend',
    subtitle:
      '24-month revenue vs operating cost trajectory, YoY growth & service line unit economics',
  },
  'fleet-sla': {
    title: 'Fleet & SLA Operations',
    subtitle:
      'On-time dispatch adherence, vehicle class deployment & regional operations matrix',
  },
  'raw-data': {
    title: 'Data Cleaning & Raw Data',
    subtitle:
      'Power Query hygiene audit, searchable 180-record ledger & cleaned CSV export',
  },
  insights: {
    title: 'Key Business Insights',
    subtitle:
      'Automated analytical takeaways & strategic recommendations based on active slicers',
  },
};

export function App() {
  const [activeSheet, setActiveSheet] = useState<SheetId>('executive');
  const [filters, setFilters] = useState<SlicerFilters>(INITIAL_FILTERS);
  const [isLocked, setIsLocked] = useState(false);
  const [zoomScale, setZoomScale] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleToggleFilter = useCallback(
    <K extends keyof SlicerFilters>(key: K, value: SlicerFilters[K][number]) => {
      if (isLocked) return;
      setFilters((prev) => {
        const current = prev[key] as SlicerFilters[K][number][];
        const exists = current.includes(value);
        const next = exists
          ? current.filter((item) => item !== value)
          : [...current, value];
        return { ...prev, [key]: next };
      });
    },
    [isLocked]
  );

  const handleClearGroup = useCallback(
    (key: keyof SlicerFilters) => {
      if (isLocked) return;
      setFilters((prev) => ({ ...prev, [key]: [] }));
    },
    [isLocked]
  );

  const handleResetAllFilters = useCallback(() => {
    if (isLocked) return;
    setFilters(INITIAL_FILTERS);
  }, [isLocked]);

  const activeFilterCount =
    filters.branches.length +
    filters.serviceLines.length +
    filters.vehicleCategories.length +
    filters.orderStatuses.length;

  const filteredRecords = useMemo(
    () => filterRecords(MOBILITY_DATASET, filters),
    [filters]
  );

  const kpis = useMemo(() => computeKpis(filteredRecords), [filteredRecords]);
  const monthlyTrend = useMemo(
    () => buildMonthlyTrend(filteredRecords),
    [filteredRecords]
  );
  const serviceBreakdown = useMemo(
    () => buildServiceLineBreakdown(filteredRecords),
    [filteredRecords]
  );
  const branchBreakdown = useMemo(
    () => buildBranchBreakdown(filteredRecords),
    [filteredRecords]
  );
  const vehicleUtilization = useMemo(
    () => buildVehicleUtilization(filteredRecords),
    [filteredRecords]
  );

  const sheetMeta = SHEET_TITLES[activeSheet];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#1C1917]">
      <TopHeader
        isLocked={isLocked}
        onToggleLock={() => setIsLocked((v) => !v)}
        zoomScale={zoomScale}
        onZoomIn={() => setZoomScale((z) => Math.min(120, z + 10))}
        onZoomOut={() => setZoomScale((z) => Math.max(80, z - 10))}
        onZoomReset={() => setZoomScale(100)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* Main Workspace Canvas */}
      <div className="flex-1 overflow-auto">
        <div
          className="p-4 lg:p-6 max-w-[1600px] mx-auto transition-transform origin-top-left"
          style={
            zoomScale !== 100
              ? {
                  zoom: `${zoomScale}%`,
                }
              : undefined
          }
        >
          <div className="flex flex-col lg:flex-row gap-5 items-stretch">
            <Sidebar
              activeSheet={activeSheet}
              onSelectSheet={setActiveSheet}
              activeFilterCount={activeFilterCount}
              filteredCount={filteredRecords.length}
              totalCount={MOBILITY_DATASET.length}
            />

            <main className="flex-1 min-w-0 space-y-5">
              {/* Sheet Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[20px] font-bold text-[#1C1917] tracking-tight">
                    {sheetMeta.title}
                  </h2>
                  <p className="text-[13px] text-[#6B665F]">
                    {sheetMeta.subtitle}
                  </p>
                </div>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={handleResetAllFilters}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EFECE6] border border-[#DDD7CC] text-[12px] font-medium text-[#1C1917] hover:bg-[#E4DFD5] disabled:opacity-50 cursor-pointer transition-colors"
                  >
                    <FilterX className="w-3.5 h-3.5 text-[#C86D44]" strokeWidth={1.75} />
                    <span>Reset All Slicers ({activeFilterCount})</span>
                  </button>
                )}
              </div>

              {/* Active Sheet Content */}
              {activeSheet === 'executive' && (
                <div className="space-y-5">
                  <KpiGrid kpis={kpis} />
                  <SlicerPanel
                    filters={filters}
                    onToggleFilter={handleToggleFilter}
                    onClearGroup={handleClearGroup}
                    isLocked={isLocked}
                  />
                  <ExecutiveCharts
                    monthlyTrend={monthlyTrend}
                    serviceBreakdown={serviceBreakdown}
                    branchBreakdown={branchBreakdown}
                    vehicleUtilization={vehicleUtilization}
                    totalRevenue={kpis.totalRevenue}
                  />
                </div>
              )}

              {activeSheet === 'sales-trend' && (
                <SalesTrendSheet records={filteredRecords} />
              )}

              {activeSheet === 'fleet-sla' && (
                <FleetSlaSheet records={filteredRecords} />
              )}

              {activeSheet === 'raw-data' && (
                <RawDataSheet records={filteredRecords} />
              )}

              {activeSheet === 'insights' && (
                <InsightsSheet records={filteredRecords} kpis={kpis} />
              )}
            </main>
          </div>
        </div>
      </div>

      <ExcelBottomBar
        activeSheet={activeSheet}
        onSelectSheet={setActiveSheet}
        filteredCount={filteredRecords.length}
        averageRevenue={kpis.avgRevenuePerOrder}
        totalRevenue={kpis.totalRevenue}
        isLocked={isLocked}
      />
    </div>
  );
}

export default App;
