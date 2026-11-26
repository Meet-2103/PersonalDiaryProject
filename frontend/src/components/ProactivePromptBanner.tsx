import React, { useCallback, useEffect, useState } from 'react';
import { fetchProactivePrompt } from '../api/notesApi';

const FALLBACK_PROMPT = 'What stood out to you most today?';

interface ProactivePromptBannerProps {
  refreshTrigger?: number;
  onUseAsSection: (promptText: string) => void;
  onLoadingChange?: (loading: boolean) => void;
}

export const ProactivePromptBanner: React.FC<ProactivePromptBannerProps> = ({
  refreshTrigger = 0,
  onUseAsSection,
  onLoadingChange,
}) => {
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isDismissed, setIsDismissed] = useState<boolean>(false);

  const loadPrompt = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    onLoadingChange?.(true);

    try {
      const text = await fetchProactivePrompt();
      const trimmed = text.trim();
      setPrompt(trimmed.length > 0 ? trimmed : FALLBACK_PROMPT);
    } catch {
      setError("Couldn't load reflection prompt — write freely or retry.");
    } finally {
      setIsLoading(false);
      onLoadingChange?.(false);
    }
  }, [onLoadingChange]);

  useEffect(() => {
    void loadPrompt();
  }, [loadPrompt]);

  useEffect(() => {
    if (refreshTrigger > 0) {
      setIsDismissed(false);
      void loadPrompt();
    }
  }, [refreshTrigger, loadPrompt]);

  if (isDismissed) {
    return (
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => setIsDismissed(false)}
          className="chronicle-focus text-[12px] font-medium text-[#6C6257] hover:text-[#8C3B2B] underline underline-offset-2 cursor-pointer"
        >
          Show reflection prompt
        </button>
      </div>
    );
  }

  const displayPrompt = prompt || FALLBACK_PROMPT;

  return (
    <section
      aria-label="Proactive reflection prompt"
      className="rounded-lg bg-[#F2DFDB] border border-[#D8CFC0] p-4 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] uppercase tracking-[0.08em] font-semibold text-[#8C3B2B] mb-1">
            Reflection Prompt
          </p>

          {isLoading ? (
            <div
              aria-label="Loading reflection prompt"
              className="flex flex-col gap-1.5 py-1"
            >
              <div className="h-4 w-3/4 rounded bg-[#D8CFC0]/70 animate-pulse" />
              <div className="h-4 w-1/2 rounded bg-[#D8CFC0]/50 animate-pulse" />
            </div>
          ) : error ? (
            <p className="text-[14px] text-[#6C6257]">{error}</p>
          ) : (
            <p className="font-serif text-[16px] leading-[1.55] text-[#231F1A]">
              {displayPrompt}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          aria-label="Dismiss reflection prompt"
          className="chronicle-focus min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 px-2 py-1 rounded text-[12px] font-medium text-[#6C6257] hover:text-[#231F1A] transition-colors cursor-pointer shrink-0"
        >
          Dismiss
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isLoading || Boolean(error)}
          onClick={() => onUseAsSection(displayPrompt)}
          className="chronicle-focus min-h-[44px] lg:min-h-0 rounded px-3 py-1.5 text-[13px] font-semibold bg-[#FBF8F1] text-[#231F1A] border border-[#D8CFC0] hover:border-[#8C3B2B] hover:text-[#8C3B2B] disabled:opacity-50 transition-colors cursor-pointer"
        >
          Use as Section
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => void loadPrompt()}
          aria-label="Refresh reflection prompt"
          className="chronicle-focus min-h-[44px] lg:min-h-0 rounded px-3 py-1.5 text-[13px] font-medium bg-transparent text-[#8C3B2B] border border-[#D8CFC0] hover:bg-[#FBF8F1] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {isLoading ? 'Refreshing…' : 'New Prompt'}
        </button>
      </div>
    </section>
  );
};

