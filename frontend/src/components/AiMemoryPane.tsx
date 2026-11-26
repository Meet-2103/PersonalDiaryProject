import React, { useState } from 'react';
import {
  ApiError,
  DiaryQueryResponse,
  QueryRoute,
  searchNotes,
} from '../api/notesApi';

interface AiMemoryPaneProps {
  className?: string;
}

const ROUTE_BADGE_STYLES: Record<QueryRoute, string> = {
  EXACT_TIMEFRAME: 'bg-[#E7E0D3] text-[#231F1A] border-[#D8CFC0]',
  SEMANTIC_POINT_FACT: 'bg-[#F2DFDB] text-[#8C3B2B] border-[#E3C2BA]',
  BEHAVIORAL_PATTERN: 'bg-[#EAE5D5] text-[#5C4B28] border-[#D4CAAE]',
  LONGITUDINAL_REFLECTION: 'bg-[#E3E8E2] text-[#2E4A36] border-[#C5D0C4]',
};

export const AiMemoryPane: React.FC<AiMemoryPaneProps> = ({
  className = '',
}) => {
  const [query, setQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiaryQueryResponse | null>(null);

  const runSearch = async (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await searchNotes(trimmed);
      setResult(response);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(
          `Memory search failed (HTTP ${err.status}). Check the Spring Boot backend logs for details.`
        );
      } else {
        setError(
          'Unable to synthesize memories right now. Ensure the Spring Boot server is running on :8080 and try again.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void runSearch(query);
  };

  return (
    <aside
      aria-label="AI memory synthesis"
      className={`bg-[#F5F0E6] p-6 flex flex-col gap-4 h-full overflow-y-auto ${className}`}
    >
      <div>
        <h2 className="font-serif text-[18px] leading-[1.2] font-semibold text-[#231F1A]">
          AI Memory Synthesis
        </h2>
        <p className="mt-1 text-[12px] leading-[1.4] text-[#6C6257]">
          Query your chronicle across timeframes, facts, patterns, and long-term themes.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <label htmlFor="chronicle-search-input" className="sr-only">
          Ask your memory
        </label>
        <input
          id="chronicle-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What patterns show up in my November notes?"
          className="chronicle-focus w-full rounded-md bg-[#FBF8F1] border border-[#D8CFC0] px-3 py-2 text-[14px] text-[#231F1A] placeholder:text-[#6C6257]/80 outline-none focus:border-[#8C3B2B]"
        />
        <button
          type="submit"
          disabled={isLoading || query.trim().length === 0}
          className="chronicle-focus min-h-[44px] lg:min-h-0 rounded-md px-4 py-2 text-[13px] font-semibold bg-[#8C3B2B] text-white hover:bg-[#753022] disabled:opacity-60 transition-colors cursor-pointer self-start"
        >
          {isLoading ? 'Synthesizing…' : 'Ask Memory'}
        </button>
      </form>

      <div aria-live="polite" className="flex flex-col gap-4">
        {isLoading && (
          <div className="rounded-lg bg-[#FBF8F1] border border-[#D8CFC0] p-4 flex flex-col gap-2">
            <p className="text-[13px] font-semibold text-[#8C3B2B]">
              Synthesizing memory…
            </p>
            <div className="h-3 w-full rounded bg-[#E7E0D3] animate-pulse" />
            <div className="h-3 w-5/6 rounded bg-[#E7E0D3] animate-pulse" />
            <div className="h-3 w-2/3 rounded bg-[#E7E0D3] animate-pulse" />
          </div>
        )}

        {!isLoading && error && (
          <div
            role="alert"
            className="rounded-lg bg-[#F2DFDB] border border-[#9E2A2B]/40 p-4 flex flex-col gap-2 text-[14px] text-[#9E2A2B]"
          >
            <p className="font-medium">{error}</p>
            <button
              type="button"
              onClick={() => void runSearch(query)}
              className="chronicle-focus self-start rounded px-3 py-1 text-[12px] font-semibold bg-[#9E2A2B] text-white hover:bg-[#7F2021] transition-colors cursor-pointer"
            >
              Retry Search
            </button>
          </div>
        )}

        {!isLoading && !error && !result && (
          <div className="rounded-lg bg-[#FBF8F1] border border-[#D8CFC0] p-4 text-[14px] leading-[1.55] text-[#6C6257]">
            Ask a question about your past entries — e.g. &apos;What patterns show up in my November notes?&apos;
          </div>
        )}

        {!isLoading && !error && result && (
          <div className="flex flex-col gap-4">
            <article className="rounded-lg bg-[#FBF8F1] border border-[#D8CFC0] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded px-2 py-0.5 font-mono text-[11px] font-semibold border ${
                    ROUTE_BADGE_STYLES[result.appliedRoute]
                  }`}
                >
                  {result.appliedRoute}
                </span>
              </div>

              <p className="text-[16px] leading-[1.55] text-[#231F1A] whitespace-pre-wrap">
                {result.answer}
              </p>

              {result.keyThemes && result.keyThemes.length > 0 && (
                <div className="pt-2 border-t border-[#D8CFC0] flex flex-wrap gap-1.5">
                  {result.keyThemes.map((theme, idx) => (
                    <span
                      key={`${theme}-${idx}`}
                      className="inline-flex items-center rounded px-2 py-0.5 text-[12px] font-medium bg-[#EFEAE0] text-[#231F1A] border border-[#D8CFC0]"
                    >
                      {theme}
                    </span>
                  ))}
                </div>
              )}
            </article>

            <section aria-label="Source citations" className="flex flex-col gap-2">
              <h3 className="text-[12px] leading-[1.4] uppercase tracking-[0.08em] font-semibold text-[#6C6257]">
                Grounded Sources
              </h3>

              {!result.sources || result.sources.length === 0 ? (
                <div className="rounded-md bg-[#FBF8F1] border border-[#D8CFC0] p-3 text-[13px] text-[#6C6257]">
                  No direct source excerpts matched.
                </div>
              ) : (
                result.sources.map((source, idx) => (
                  <article
                    key={`${source.noteId ?? 'src'}-${idx}`}
                    className="rounded-md bg-[#FBF8F1] border border-[#D8CFC0] p-3 flex flex-col gap-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-mono text-[11px] font-semibold text-[#8C3B2B]">
                        {source.sourceType}
                      </span>
                      <span className="font-mono text-[11px] text-[#6C6257]">
                        {source.date ?? 'Undated'}
                      </span>
                    </div>
                    {source.sourceCategory && (
                      <span className="text-[12px] font-semibold text-[#6C6257]">
                        {source.sourceCategory}
                      </span>
                    )}
                    <p className="font-serif text-[13px] leading-[1.5] text-[#231F1A]">
                      {source.excerpt}
                    </p>
                  </article>
                ))
              )}
            </section>
          </div>
        )}
      </div>
    </aside>
  );
};

