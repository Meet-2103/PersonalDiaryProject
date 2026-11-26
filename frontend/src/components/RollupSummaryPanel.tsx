import React, { useState } from 'react';
import {
  AggregatedNoteSummary,
  BackfillResponse,
  DailyNoteSummary,
} from '../api/notesApi';
import { RollupActionType } from './ArchiveRail';

export type RollupResult =
  | { kind: 'daily'; data: DailyNoteSummary | null; date: string }
  | {
      kind: 'monthly';
      data: AggregatedNoteSummary | null;
      year: number;
      month: number;
    }
  | { kind: 'yearly'; data: AggregatedNoteSummary | null; year: number }
  | { kind: 'backfill'; data: BackfillResponse; year: number };

interface RollupSummaryPanelProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  activeDate: string;
  activeLoading: RollupActionType | null;
  error: string | null;
  result: RollupResult | null;
  selectedYear: number;
  selectedMonth: number;
  backfillYear: number;
  onChangeSelectedYear: (year: number) => void;
  onChangeSelectedMonth: (month: number) => void;
  onChangeBackfillYear: (year: number) => void;
  onTriggerRollup: (type: RollupActionType) => void;
}

export const RollupSummaryPanel: React.FC<RollupSummaryPanelProps> = ({
  isOpen,
  onToggleOpen,
  activeDate,
  activeLoading,
  error,
  result,
  selectedYear,
  selectedMonth,
  backfillYear,
  onChangeSelectedYear,
  onChangeSelectedMonth,
  onChangeBackfillYear,
  onTriggerRollup,
}) => {
  const [showBackfillControls, setShowBackfillControls] = useState<boolean>(true);

  return (
    <section
      aria-label="Summary rollups"
      className="mt-4 rounded-lg bg-[#FFFDF8] border border-[#D8CFC0] p-4 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-serif text-[18px] leading-[1.2] font-semibold text-[#231F1A]">
            Summary Rollups
          </h3>
          <p className="text-[12px] text-[#6C6257]">
            Generate Daily, Monthly, Yearly, or Backfill rollups from your saved chronicle entries.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={isOpen}
          className="chronicle-focus min-h-[44px] lg:min-h-0 rounded px-3 py-1.5 text-[12px] font-semibold bg-[#FBF8F1] text-[#231F1A] border border-[#D8CFC0] hover:border-[#8C3B2B] hover:text-[#8C3B2B] transition-colors cursor-pointer shrink-0"
        >
          {isOpen ? 'Hide Rollups' : 'Show Rollups'}
        </button>
      </div>

      {isOpen && (
        <div className="flex flex-col gap-4 pt-2 border-t border-[#D8CFC0]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={activeLoading !== null}
                onClick={() => onTriggerRollup('daily')}
                className="chronicle-focus min-h-[44px] lg:min-h-0 rounded px-3 py-1.5 text-[13px] font-medium bg-[#FBF8F1] text-[#231F1A] border border-[#D8CFC0] hover:border-[#8C3B2B] hover:text-[#8C3B2B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {activeLoading === 'daily' ? 'Generating Daily…' : 'Generate Daily'}
              </button>
              <span className="font-mono text-[11px] text-[#6C6257]">
                {activeDate}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="text-[12px] text-[#6C6257] flex items-center gap-1">
                <span>Year</span>
                <input
                  type="number"
                  min={2000}
                  max={2100}
                  value={selectedYear}
                  onChange={(e) =>
                    onChangeSelectedYear(Number(e.target.value) || selectedYear)
                  }
                  aria-label="Summary year"
                  className="chronicle-focus w-20 rounded bg-[#FBF8F1] border border-[#D8CFC0] px-2 py-1 font-mono text-[12px] text-[#231F1A]"
                />
              </label>

              <label className="text-[12px] text-[#6C6257] flex items-center gap-1">
                <span>Month</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={selectedMonth}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 1 && val <= 12) {
                      onChangeSelectedMonth(val);
                    }
                  }}
                  aria-label="Summary month"
                  className="chronicle-focus w-14 rounded bg-[#FBF8F1] border border-[#D8CFC0] px-2 py-1 font-mono text-[12px] text-[#231F1A]"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={activeLoading !== null}
              onClick={() => onTriggerRollup('monthly')}
              className="chronicle-focus min-h-[44px] lg:min-h-0 rounded px-3 py-1.5 text-[13px] font-medium bg-[#FBF8F1] text-[#231F1A] border border-[#D8CFC0] hover:border-[#8C3B2B] hover:text-[#8C3B2B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {activeLoading === 'monthly'
                ? 'Generating Monthly…'
                : 'Generate Monthly'}
            </button>

            <button
              type="button"
              disabled={activeLoading !== null}
              onClick={() => onTriggerRollup('yearly')}
              className="chronicle-focus min-h-[44px] lg:min-h-0 rounded px-3 py-1.5 text-[13px] font-medium bg-[#FBF8F1] text-[#231F1A] border border-[#D8CFC0] hover:border-[#8C3B2B] hover:text-[#8C3B2B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {activeLoading === 'yearly' ? 'Generating Yearly…' : 'Generate Yearly'}
            </button>

            <button
              type="button"
              onClick={() => setShowBackfillControls((prev) => !prev)}
              className="chronicle-focus text-[12px] font-medium text-[#6C6257] hover:text-[#8C3B2B] underline underline-offset-2 cursor-pointer ml-auto"
            >
              {showBackfillControls ? 'Hide Backfill' : 'Backfill Options'}
            </button>
          </div>

          {showBackfillControls && (
            <div className="flex flex-wrap items-center gap-2 rounded-md bg-[#F5F0E6] border border-[#D8CFC0] p-3">
              <label className="text-[12px] font-medium text-[#6C6257] flex items-center gap-2">
                <span>Backfill Year</span>
                <input
                  type="number"
                  min={2000}
                  max={2100}
                  value={backfillYear}
                  onChange={(e) =>
                    onChangeBackfillYear(Number(e.target.value) || 2025)
                  }
                  aria-label="Backfill year"
                  className="chronicle-focus w-20 rounded bg-[#FBF8F1] border border-[#D8CFC0] px-2 py-1 font-mono text-[12px] text-[#231F1A]"
                />
              </label>
              <button
                type="button"
                disabled={activeLoading !== null}
                onClick={() => onTriggerRollup('backfill')}
                className="chronicle-focus min-h-[44px] lg:min-h-0 rounded px-3 py-1.5 text-[13px] font-semibold bg-[#FBF8F1] text-[#8C3B2B] border border-[#D8CFC0] hover:border-[#8C3B2B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {activeLoading === 'backfill'
                  ? `Backfilling ${backfillYear}…`
                  : 'Backfill Year'}
              </button>
            </div>
          )}

          {activeLoading && (
            <div
              aria-live="polite"
              className="rounded-md bg-[#FBF8F1] border border-[#D8CFC0] p-4 flex items-center gap-3 text-[13px] text-[#6C6257]"
            >
              <span
                aria-hidden="true"
                className="inline-block h-4 w-4 rounded-full border-2 border-[#8C3B2B] border-t-transparent animate-spin"
              />
              <span>
                {activeLoading === 'backfill'
                  ? `Backfilling ${backfillYear}…`
                  : `Generating ${activeLoading} summary…`}
              </span>
            </div>
          )}

          {!activeLoading && error && (
            <div
              role="alert"
              className="rounded-md bg-[#F2DFDB] border border-[#9E2A2B]/40 p-3 text-[13px] font-medium text-[#9E2A2B]"
            >
              {error}
            </div>
          )}

          {!activeLoading && !error && result && (
            <div
              aria-live="polite"
              className="rounded-md bg-[#FBF8F1] border border-[#D8CFC0] p-4 flex flex-col gap-3"
            >
              {result.kind === 'daily' &&
                (result.data === null ? (
                  <p className="text-[14px] text-[#6C6257]">
                    No notes found for {result.date} to summarize.
                  </p>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[12px] font-semibold text-[#8C3B2B]">
                        DAILY · {result.data.summaryDate}
                      </span>
                    </div>
                    {result.data.highs && (
                      <div>
                        <h4 className="text-[12px] uppercase tracking-[0.08em] font-semibold text-[#6C6257]">
                          Highs
                        </h4>
                        <p className="text-[14px] leading-[1.55] text-[#231F1A] mt-0.5">
                          {result.data.highs}
                        </p>
                      </div>
                    )}
                    {result.data.targetCompletions && (
                      <div>
                        <h4 className="text-[12px] uppercase tracking-[0.08em] font-semibold text-[#6C6257]">
                          Target Completions
                        </h4>
                        <p className="text-[14px] leading-[1.55] text-[#231F1A] mt-0.5">
                          {result.data.targetCompletions}
                        </p>
                      </div>
                    )}
                    {result.data.insights && (
                      <div>
                        <h4 className="text-[12px] uppercase tracking-[0.08em] font-semibold text-[#6C6257]">
                          Insights
                        </h4>
                        <p className="text-[14px] leading-[1.55] text-[#231F1A] mt-0.5">
                          {result.data.insights}
                        </p>
                      </div>
                    )}
                    <div>
                      <h4 className="text-[12px] uppercase tracking-[0.08em] font-semibold text-[#6C6257]">
                        Full Summary
                      </h4>
                      <p className="font-serif text-[15px] leading-[1.6] text-[#231F1A] mt-0.5 whitespace-pre-wrap">
                        {result.data.fullSummaryText}
                      </p>
                    </div>
                  </>
                ))}

              {result.kind === 'monthly' &&
                (result.data === null ? (
                  <p className="text-[14px] text-[#6C6257]">
                    No daily summaries available for {result.month}/{result.year}.
                  </p>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[12px] font-semibold text-[#8C3B2B]">
                        {result.data.type} · {result.data.startDate} →{' '}
                        {result.data.endDate}
                      </span>
                    </div>
                    <p className="font-serif text-[15px] leading-[1.6] text-[#231F1A] whitespace-pre-wrap">
                      {result.data.summaryText}
                    </p>
                  </>
                ))}

              {result.kind === 'yearly' &&
                (result.data === null ? (
                  <p className="text-[14px] text-[#6C6257]">
                    No monthly summaries available for {result.year}.
                  </p>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[12px] font-semibold text-[#8C3B2B]">
                        {result.data.type} · {result.data.startDate} →{' '}
                        {result.data.endDate}
                      </span>
                    </div>
                    <p className="font-serif text-[15px] leading-[1.6] text-[#231F1A] whitespace-pre-wrap">
                      {result.data.summaryText}
                    </p>
                  </>
                ))}

              {result.kind === 'backfill' && (
                <div className="flex flex-col gap-1.5 text-[14px] text-[#231F1A]">
                  <span className="font-mono text-[12px] font-semibold text-[#8C3B2B]">
                    BACKFILL COMPLETE · {result.data.year}
                  </span>
                  <p>
                    Daily summaries created:{' '}
                    <strong className="font-semibold">
                      {result.data.dailySummariesCreated}
                    </strong>
                  </p>
                  <p>
                    Monthly summaries created:{' '}
                    <strong className="font-semibold">
                      {result.data.monthlySummariesCreated}
                    </strong>
                  </p>
                  <p>
                    Yearly summary created:{' '}
                    <strong className="font-semibold">
                      {result.data.yearlySummaryCreated ? 'Yes' : 'No'}
                    </strong>
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

