import { CheckCircle2, Lock } from 'lucide-react';
import type { SheetId } from '../types/dashboard';
import { formatIdrCompact } from '../utils/analytics';

interface ExcelBottomBarProps {
  activeSheet: SheetId;
  onSelectSheet: (sheet: SheetId) => void;
  filteredCount: number;
  averageRevenue: number;
  totalRevenue: number;
  isLocked: boolean;
}

const SHEET_TABS: { id: SheetId; label: string }[] = [
  { id: 'executive', label: 'Executive Overview' },
  { id: 'sales-trend', label: 'Sales & Revenue Trend' },
  { id: 'fleet-sla', label: 'Fleet & SLA Operations' },
  { id: 'raw-data', label: 'Data Cleaning & Raw Data' },
  { id: 'insights', label: 'Key Business Insights' },
];

export function ExcelBottomBar({
  activeSheet,
  onSelectSheet,
  filteredCount,
  averageRevenue,
  totalRevenue,
  isLocked,
}: ExcelBottomBarProps) {
  return (
    <footer className="shrink-0 select-none">
      {/* Excel Sheet Tabs Bar */}
      <div className="bg-[#EFECE6] border-t border-[#E2DDD3] px-3 lg:px-6 flex items-end gap-1 overflow-x-auto">
        {SHEET_TABS.map((tab) => {
          const isActive = activeSheet === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSheet(tab.id)}
              className={`relative px-4 py-2 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer rounded-t-[6px] ${
                isActive
                  ? 'bg-[#FFFFFF] text-[#1C1917] font-semibold border-x border-t-[2.5px] border-x-[#E2DDD3] border-t-[#2D5A47] -mb-px z-10'
                  : 'text-[#6B665F] hover:text-[#1C1917] hover:bg-[#E5E0D8]/60 border-t-[2.5px] border-t-transparent'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Excel Status Bar */}
      <div className="bg-[#1E2F26] text-[#A7B8AE] px-4 lg:px-6 py-1.5 text-[11px] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[#FAF9F6] font-medium">
            {isLocked ? (
              <>
                <Lock className="w-3 h-3 text-[#EAD8B1]" />
                <span>Interaction Locked</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3 h-3 text-[#A7B8AE]" />
                <span>Ready</span>
              </>
            )}
          </span>
          <span className="hidden sm:inline text-[#6B8577]">|</span>
          <span className="hidden sm:inline">
            Workbook: <strong className="text-[#FAF9F6] font-medium">Mobility_FleetOps_BI_2025_2026.xlsx</strong>
          </span>
        </div>

        <div className="flex items-center gap-4 sm:gap-6 font-mono-num">
          <div>
            <span className="text-[#A7B8AE] font-sans mr-1.5">Filtered Rows:</span>
            <span className="text-[#FAF9F6] font-semibold">{filteredCount}</span>
          </div>
          <div>
            <span className="text-[#A7B8AE] font-sans mr-1.5">Average:</span>
            <span className="text-[#FAF9F6] font-semibold">
              {formatIdrCompact(averageRevenue)}
            </span>
          </div>
          <div>
            <span className="text-[#A7B8AE] font-sans mr-1.5">Sum:</span>
            <span className="text-[#EAD8B1] font-semibold">
              {formatIdrCompact(totalRevenue)}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
