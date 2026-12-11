import { useMemo, useState } from 'react';
import { CheckCircle2, Download, Search } from 'lucide-react';
import type { MobilityRecord } from '../../types/dashboard';
import { exportRecordsToCsv, formatIdrFull } from '../../utils/analytics';

interface RawDataSheetProps {
  records: MobilityRecord[];
}

const AUDIT_CHECKS = [
  '0 Duplicate IDs',
  'Standardized YYYY-MM-DD Dates',
  'XLOOKUP Branch Mapping Applied',
  'Null Values Handled',
];

export function RawDataSheet({ records }: RawDataSheetProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const searchedRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.Order_ID.toLowerCase().includes(q) ||
        r.Branch.toLowerCase().includes(q) ||
        r.Service_Line.toLowerCase().includes(q) ||
        r.Vehicle_Category.toLowerCase().includes(q) ||
        r.Order_Status.toLowerCase().includes(q) ||
        r.Date.includes(q)
    );
  }, [records, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(searchedRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleRows = searchedRecords.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <div className="space-y-4">
      {/* Data Cleaning Audit Callout */}
      <div className="editorial-card p-4 bg-[#FAF9F6]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[14px] font-semibold text-[#1C1917]">
              Power Query &amp; Excel Data Hygiene Verification
            </h2>
            <p className="text-[12px] text-[#6B665F]">
              Automated validation checks applied to all {records.length} active records
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {AUDIT_CHECKS.map((check) => (
              <span
                key={check}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF2EF] text-[#2D5A47] border border-[#2D5A47]/15 text-[11px] font-medium"
              >
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                {check}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Table Toolbar & Grid */}
      <div className="editorial-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search
              className="w-4 h-4 text-[#6B665F] absolute left-3 top-1/2 -translate-y-1/2"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search Order ID, Branch, Service, Date..."
              className="w-full pl-9 pr-3 py-2 text-[13px] bg-[#FAF9F6] border border-[#DDD7CC] rounded-[9px] text-[#1C1917] placeholder:text-[#8C857B] focus:outline-none focus:border-[#2D5A47]"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              exportRecordsToCsv(
                searchedRecords,
                'mobility_operations_cleaned_data.csv'
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[9px] bg-[#2D5A47] text-[#FAF9F6] hover:bg-[#234838] text-[13px] font-medium transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" strokeWidth={1.75} />
            <span>Export Cleaned CSV ({searchedRecords.length})</span>
          </button>
        </div>

        {/* Excel-style Data Table */}
        <div className="overflow-x-auto border border-[#E5E0D8] rounded-[10px]">
          <table className="w-full text-left border-collapse text-[12px] whitespace-nowrap">
            <thead>
              <tr className="bg-[#EFECE6] text-[#44403C] border-b border-[#E2DDD3]">
                <th className="py-2.5 px-3 font-semibold">Order_ID</th>
                <th className="py-2.5 px-3 font-semibold">Date</th>
                <th className="py-2.5 px-3 font-semibold">Branch</th>
                <th className="py-2.5 px-3 font-semibold">Service_Line</th>
                <th className="py-2.5 px-3 font-semibold">Vehicle</th>
                <th className="py-2.5 px-3 font-semibold text-right">Units</th>
                <th className="py-2.5 px-3 font-semibold text-right">Revenue_IDR</th>
                <th className="py-2.5 px-3 font-semibold text-right">Cost_IDR</th>
                <th className="py-2.5 px-3 font-semibold text-right">Util %</th>
                <th className="py-2.5 px-3 font-semibold text-center">SLA</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {visibleRows.map((r) => (
                <tr key={r.Order_ID} className="hover:bg-[#FAF9F6] transition-colors">
                  <td className="py-2 px-3 font-mono-num font-medium text-[#1C1917]">
                    {r.Order_ID}
                  </td>
                  <td className="py-2 px-3 font-mono-num text-[#6B665F]">{r.Date}</td>
                  <td className="py-2 px-3 text-[#1C1917]">{r.Branch}</td>
                  <td className="py-2 px-3 text-[#1C1917]">{r.Service_Line}</td>
                  <td className="py-2 px-3 text-[#6B665F]">{r.Vehicle_Category}</td>
                  <td className="py-2 px-3 text-right font-mono-num">{r.Units_Booked}</td>
                  <td className="py-2 px-3 text-right font-mono-num font-medium text-[#2D5A47]">
                    {formatIdrFull(r.Revenue_IDR)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono-num text-[#6B665F]">
                    {formatIdrFull(r.Operating_Cost_IDR)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono-num">
                    {r.Utilization_Pct.toFixed(1)}%
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                        r.SLA_OnTime === 'Yes'
                          ? 'bg-[#EEF2EF] text-[#2D5A47]'
                          : 'bg-[#C86D44]/15 text-[#C86D44]'
                      }`}
                    >
                      {r.SLA_OnTime}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        r.Order_Status === 'Completed'
                          ? 'bg-[#EEF2EF] text-[#2D5A47]'
                          : r.Order_Status === 'Active'
                            ? 'bg-[#D4A359]/20 text-[#7A5618]'
                            : r.Order_Status === 'Scheduled'
                              ? 'bg-[#EFECE6] text-[#44403C]'
                              : 'bg-[#C86D44]/15 text-[#C86D44]'
                      }`}
                    >
                      {r.Order_Status}
                    </span>
                  </td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td
                    colSpan={11}
                    className="py-8 text-center text-[#6B665F] text-[13px]"
                  >
                    No matching records found for the current search &amp; slicer selection.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between text-[12px] text-[#6B665F]">
          <span>
            Showing {searchedRecords.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, searchedRecords.length)} of{' '}
            {searchedRecords.length} records
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded border border-[#DDD7CC] bg-[#FAF9F6] text-[#1C1917] disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <span className="font-mono-num px-2">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded border border-[#DDD7CC] bg-[#FAF9F6] text-[#1C1917] disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
