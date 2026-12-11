import { FilterX } from 'lucide-react';
import {
  BRANCHES,
  ORDER_STATUSES,
  SERVICE_LINES,
  VEHICLE_CATEGORIES,
} from '../data/mobilityData';
import type { SlicerFilters } from '../types/dashboard';

interface SlicerPanelProps {
  filters: SlicerFilters;
  onToggleFilter: <K extends keyof SlicerFilters>(
    key: K,
    value: SlicerFilters[K][number]
  ) => void;
  onClearGroup: (key: keyof SlicerFilters) => void;
  isLocked: boolean;
}

interface SlicerBoxProps<T extends string> {
  title: string;
  options: readonly T[];
  selected: T[];
  onToggle: (val: T) => void;
  onClear: () => void;
  isLocked: boolean;
  columns?: 1 | 2;
}

function SlicerBox<T extends string>({
  title,
  options,
  selected,
  onToggle,
  onClear,
  isLocked,
  columns = 2,
}: SlicerBoxProps<T>) {
  const hasSelection = selected.length > 0;

  return (
    <div className="bg-[#EFECE6] border border-[#E2DDD3] rounded-[12px] overflow-hidden flex flex-col">
      {/* Slicer Header */}
      <div className="bg-[#E4DFD5] px-3.5 py-2 flex items-center justify-between gap-2 border-b border-[#D8D2C5]">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[12px] font-semibold text-[#1C1917] truncate">
            {title}
          </span>
          {hasSelection && (
            <span className="text-[10px] font-mono-num font-semibold px-1.5 py-0.2 bg-[#2D5A47] text-[#FAF9F6] rounded-full">
              {selected.length}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClear}
          disabled={!hasSelection || isLocked}
          title="Clear Filter"
          className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-[#FAF9F6]/80 text-[#44403C] border border-[#D4CEC2] hover:bg-[#FFFFFF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shrink-0"
        >
          <FilterX className="w-3 h-3" strokeWidth={1.75} />
          <span>Clear Filter</span>
        </button>
      </div>

      {/* Slicer Tiles */}
      <div
        className={`p-2.5 grid gap-1.5 ${
          columns === 2 ? 'grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {options.map((opt) => {
          const isSelected = selected.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              disabled={isLocked}
              onClick={() => onToggle(opt)}
              className={`px-2.5 py-1.5 rounded-[7px] text-[12px] font-medium text-left truncate transition-all border ${
                isLocked ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'
              } ${
                isSelected
                  ? 'bg-[#2D5A47] text-[#FFFFFF] border-[#2D5A47] shadow-xs'
                  : 'bg-[#FAF9F6] text-[#292524] border-[#DDD7CC] hover:border-[#2D5A47]/40 hover:bg-[#FFFFFF]'
              }`}
              title={opt}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SlicerPanel({
  filters,
  onToggleFilter,
  onClearGroup,
  isLocked,
}: SlicerPanelProps) {
  return (
    <section
      aria-label="Interactive Excel Slicers"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      <SlicerBox
        title="Branch / Region"
        options={BRANCHES}
        selected={filters.branches}
        onToggle={(val) => onToggleFilter('branches', val)}
        onClear={() => onClearGroup('branches')}
        isLocked={isLocked}
      />
      <SlicerBox
        title="Service Line"
        options={SERVICE_LINES}
        selected={filters.serviceLines}
        onToggle={(val) => onToggleFilter('serviceLines', val)}
        onClear={() => onClearGroup('serviceLines')}
        isLocked={isLocked}
      />
      <SlicerBox
        title="Vehicle Category"
        options={VEHICLE_CATEGORIES}
        selected={filters.vehicleCategories}
        onToggle={(val) => onToggleFilter('vehicleCategories', val)}
        onClear={() => onClearGroup('vehicleCategories')}
        isLocked={isLocked}
      />
      <SlicerBox
        title="Order Status"
        options={ORDER_STATUSES}
        selected={filters.orderStatuses}
        onToggle={(val) => onToggleFilter('orderStatuses', val)}
        onClear={() => onClearGroup('orderStatuses')}
        isLocked={isLocked}
      />
    </section>
  );
}
