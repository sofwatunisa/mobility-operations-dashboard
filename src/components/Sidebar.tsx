import {
  LayoutDashboard,
  TrendingUp,
  Truck,
  TableProperties,
  Lightbulb,
} from 'lucide-react';
import type { SheetId } from '../types/dashboard';

interface SidebarProps {
  activeSheet: SheetId;
  onSelectSheet: (sheet: SheetId) => void;
  activeFilterCount: number;
  filteredCount: number;
  totalCount: number;
}

const NAV_ITEMS: { id: SheetId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'executive', label: 'Executive Overview', icon: LayoutDashboard },
  { id: 'sales-trend', label: 'Sales & Revenue Trend', icon: TrendingUp },
  { id: 'fleet-sla', label: 'Fleet & SLA Operations', icon: Truck },
  { id: 'raw-data', label: 'Data Cleaning & Raw Data', icon: TableProperties },
  { id: 'insights', label: 'Key Business Insights', icon: Lightbulb },
];

export function Sidebar({
  activeSheet,
  onSelectSheet,
  activeFilterCount,
  filteredCount,
  totalCount,
}: SidebarProps) {
  return (
    <aside className="w-full lg:w-[248px] shrink-0 bg-[#EFECE6] border border-[#E2DDD3] rounded-[14px] p-4 flex flex-col justify-between gap-5">
      <div className="space-y-5">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-1 pt-0.5 pb-3 border-b border-[#E2DDD3]">
          <div className="w-9 h-9 rounded-xl bg-[#2D5A47]/10 border border-[#2D5A47]/20 flex items-center justify-center shrink-0">
            {/* Minimalist transport + analytics emblem */}
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2D5A47"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 17h2l2-4h8l2 4h4" />
              <circle cx="7" cy="18" r="2" />
              <circle cx="17" cy="18" r="2" />
              <path d="M4 11V6a1 1 0 0 1 1-1h3v6" />
              <path d="M11 9V4h3v5" />
              <path d="M17 9V6h3v3" />
            </svg>
          </div>
          <div>
            <div className="text-[15px] font-bold text-[#1C1917] tracking-tight leading-tight">
              FleetOps BI
            </div>
            <div className="text-[11px] text-[#6B665F] font-medium">
              Workbook Navigator
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav aria-label="Dashboard Worksheets" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSheet === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSheet(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-[13px] font-medium transition-all text-left cursor-pointer ${
                  isActive
                    ? 'bg-[#2D5A47] text-[#FAF9F6] shadow-xs'
                    : 'text-[#44403C] hover:bg-[#E5E0D8]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#EAD8B1]' : 'text-[#2D5A47]'
                  }`}
                  strokeWidth={1.75}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Minimalist Monochrome Line-Art Accent Card */}
      <div className="bg-[#FAF9F6] border border-[#E2DDD3] rounded-[12px] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B665F]">
            Dataset Scope
          </span>
          <span className="text-[10px] font-mono-num font-semibold px-1.5 py-0.5 rounded bg-[#EEF2EF] text-[#2D5A47]">
            {filteredCount}/{totalCount}
          </span>
        </div>

        {/* Monochrome line-art fleet/route illustration */}
        <div className="py-1">
          <svg
            viewBox="0 0 180 34"
            className="w-full h-8 text-[#6B665F]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 24 H174"
              stroke="#DDD7CC"
              strokeWidth="1.25"
              strokeDasharray="3 3"
            />
            <circle cx="18" cy="24" r="3" fill="#FAF9F6" stroke="#2D5A47" strokeWidth="1.5" />
            <circle cx="68" cy="24" r="2.5" fill="#FAF9F6" stroke="#6B665F" strokeWidth="1.5" />
            <circle cx="118" cy="24" r="2.5" fill="#FAF9F6" stroke="#6B665F" strokeWidth="1.5" />
            <circle cx="164" cy="24" r="3" fill="#2D5A47" />
            <path
              d="M18 21 C45 6, 95 6, 164 21"
              stroke="#2D5A47"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <rect x="82" y="5" width="16" height="8" rx="2" fill="#EFECE6" stroke="#6B665F" strokeWidth="1.2" />
          </svg>
        </div>

        <div>
          <p className="text-[12px] font-semibold text-[#1C1917]">
            Jan 2025 – Dec 2026 • 6 Branches
          </p>
          <p className="text-[11px] text-[#6B665F] mt-0.5">
            {activeFilterCount > 0
              ? `${activeFilterCount} active slicer${activeFilterCount > 1 ? 's' : ''} applied`
              : 'All regions & service lines active'}
          </p>
        </div>
      </div>
    </aside>
  );
}
