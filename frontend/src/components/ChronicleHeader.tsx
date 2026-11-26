import React from 'react';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface ChronicleHeaderProps {
  saveStatus: SaveStatus;
  saveStatusMessage: string;
  onNewPrompt?: () => void;
  onSaveNote: () => void;
  isLoadingPrompt?: boolean;
}

export const ChronicleHeader: React.FC<ChronicleHeaderProps> = ({
  saveStatus,
  saveStatusMessage,
  onNewPrompt,
  onSaveNote,
  isLoadingPrompt = false,
}) => {
  const isSaving = saveStatus === 'saving';

  return (
    <header className="h-12 shrink-0 flex items-center justify-between px-6 py-2 bg-[#E7E0D3] border-b border-[#D8CFC0]">
      <div className="flex items-center gap-2 min-w-0">
        <h1 className="font-serif text-[18px] leading-[1.2] font-semibold text-[#231F1A] truncate">
          Chronicle Desk
        </h1>
        <span className="hidden sm:inline-block rounded px-2 py-0.5 text-[12px] font-semibold bg-[#F2DFDB] text-[#8C3B2B] shrink-0">
          Warm Editorial
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div
          aria-live="polite"
          className="text-[12px] font-medium min-w-[1px]"
        >
          {saveStatus === 'saving' && (
            <span className="inline-flex items-center rounded px-2 py-1 bg-[#FBF8F1] text-[#6C6257] border border-[#D8CFC0]">
              Saving…
            </span>
          )}
          {saveStatus === 'saved' && (
            <span className="inline-flex items-center rounded px-2 py-1 bg-[#FBF8F1] text-[#3A6B4C] border border-[#3A6B4C]/30 font-semibold">
              {saveStatusMessage || 'Saved to chronicle'}
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="inline-flex items-center rounded px-2 py-1 bg-[#F2DFDB] text-[#9E2A2B] border border-[#9E2A2B]/30 font-semibold">
              Save failed
            </span>
          )}
        </div>

        {onNewPrompt && (
          <button
            type="button"
            onClick={onNewPrompt}
            disabled={isLoadingPrompt}
            className="chronicle-focus rounded px-3 py-1.5 text-[13px] font-medium bg-[#FBF8F1] text-[#231F1A] border border-[#D8CFC0] hover:border-[#8C3B2B] hover:text-[#8C3B2B] disabled:opacity-60 transition-colors cursor-pointer"
          >
            New Prompt
          </button>
        )}

        <button
          type="button"
          onClick={onSaveNote}
          disabled={isSaving}
          className="chronicle-focus rounded px-4 py-1.5 text-[13px] font-semibold bg-[#8C3B2B] text-white hover:bg-[#753022] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {isSaving ? 'Saving…' : 'Save Note'}
        </button>
      </div>
    </header>
  );
};
