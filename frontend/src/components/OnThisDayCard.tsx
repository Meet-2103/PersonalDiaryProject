import React, { useCallback, useEffect, useState } from 'react';
import { DailyUserNote, fetchOnThisDay } from '../api/notesApi';

interface OnThisDayCardProps {
  activeDate: string;
}

function formatExcerpt(content: string, maxLength = 140): string {
  const normalized = content.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1)}…`;
}

export const OnThisDayCard: React.FC<OnThisDayCardProps> = ({ activeDate }) => {
  const [notes, setNotes] = useState<DailyUserNote[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadOnThisDay = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchOnThisDay(activeDate);
      setNotes(Array.isArray(data) ? data : []);
    } catch {
      setError('Unable to load prior-year memories.');
    } finally {
      setIsLoading(false);
    }
  }, [activeDate]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchOnThisDay(activeDate)
      .then((data) => {
        if (!cancelled) {
          setNotes(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to load prior-year memories.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeDate]);

  if (isLoading) {
    return (
      <div
        aria-label="Loading On This Day memories"
        className="rounded-md bg-[#FBF8F1] border border-[#D8CFC0] p-3 flex flex-col gap-2"
      >
        <div className="h-3 w-2/3 rounded bg-[#E7E0D3] animate-pulse" />
        <div className="h-3 w-full rounded bg-[#E7E0D3] animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-[#FBF8F1] border border-[#D8CFC0] p-3 text-[12px] text-[#6C6257] flex items-center justify-between gap-2">
        <span>{error}</span>
        <button
          type="button"
          onClick={() => void loadOnThisDay()}
          className="chronicle-focus text-[#8C3B2B] font-semibold underline underline-offset-2 cursor-pointer shrink-0"
        >
          Retry
        </button>
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="rounded-md bg-[#FBF8F1] border border-[#D8CFC0] p-3 text-[12px] text-[#6C6257]">
        No memories recorded for this date in prior years.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {notes.map((note) => (
        <article
          key={note.id}
          className="rounded-md bg-[#FBF8F1] border border-[#D8CFC0] p-3 flex flex-col gap-1"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold text-[#8C3B2B]">
              {note.noteDate}
            </span>
            <span className="text-[11px] font-semibold text-[#6C6257] truncate">
              {note.category}
            </span>
          </div>
          <p className="font-serif text-[13px] leading-[1.5] text-[#231F1A]">
            {formatExcerpt(note.content)}
          </p>
        </article>
      ))}
    </div>
  );
};

