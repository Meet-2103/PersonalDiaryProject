import React from 'react';
import { NoteDateOverview } from '../api/notesApi';

export type RollupActionType = 'daily' | 'monthly' | 'yearly' | 'backfill';

interface ArchiveRailProps {
  activeDate: string;
  todayIso: string;
  availableDates: NoteDateOverview[];
  isLoadingDates: boolean;
  onSelectDate: (date: string) => void;
}

function formatDayLabel(isoDate: string, todayIso: string): string {
  if (isoDate === todayIso) return 'Today';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export const ArchiveRail: React.FC<ArchiveRailProps> = ({
  activeDate,
  todayIso,
  availableDates,
  isLoadingDates,
  onSelectDate,
}) => {
  const hasTodayInList = availableDates.some((d) => d.date === todayIso);
  const displayDates: NoteDateOverview[] = hasTodayInList
    ? availableDates
    : [{ date: todayIso, count: 0 }, ...availableDates];

  return (
    <nav
      aria-label="Diary archive by day"
      className="bg-[#E7E0D3] border-r border-[#D8CFC0] p-4 flex flex-col gap-4 h-full overflow-y-auto"
    >
      <section>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-[12px] leading-[1.4] uppercase tracking-[0.08em] font-semibold text-[#6C6257]">
            Notes by Day
          </h4>
        </div>

        <label className="block mb-3">
          <span className="sr-only">Jump to date</span>
          <input
            type="date"
            value={activeDate}
            onChange={(e) => {
              if (e.target.value) onSelectDate(e.target.value);
            }}
            className="chronicle-focus w-full rounded-md border border-[#D8CFC0] bg-[#FBF8F1] px-2.5 py-1.5 text-[13px] font-mono text-[#231F1A]"
          />
        </label>

        {isLoadingDates ? (
          <p className="text-[12px] text-[#6C6257] px-1">Loading days…</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {displayDates.map((entry) => {
              const isActive = entry.date === activeDate;
              return (
                <li key={entry.date}>
                  <button
                    type="button"
                    onClick={() => onSelectDate(entry.date)}
                    className={`chronicle-focus min-h-[44px] lg:min-h-0 w-full text-left px-2.5 py-2 rounded-md text-[14px] transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isActive
                        ? 'bg-[#FBF8F1] text-[#8C3B2B] font-semibold border border-[#D8CFC0]'
                        : 'text-[#231F1A] hover:bg-[#FBF8F1] hover:text-[#8C3B2B]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate">
                        {formatDayLabel(entry.date, todayIso)}
                      </div>
                      <div className="font-mono text-[11px] text-[#6C6257]">
                        {entry.date}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#EFEAE0] text-[#6C6257] border border-[#D8CFC0] shrink-0">
                      {entry.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </nav>
  );
};
