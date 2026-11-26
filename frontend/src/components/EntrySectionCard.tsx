import React, { useState } from 'react';

export interface DraftSection {
  id: string;
  category: string;
  content: string;
  timestamp: string;
}

interface EntrySectionCardProps {
  section: DraftSection;
  canRemove: boolean;
  onChangeCategory: (id: string, category: string) => void;
  onChangeContent: (id: string, content: string) => void;
  onRemove: (id: string) => void;
}

export const EntrySectionCard: React.FC<EntrySectionCardProps> = ({
  section,
  canRemove,
  onChangeCategory,
  onChangeContent,
  onRemove,
}) => {
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  const handleRemoveClick = () => {
    if (section.content.trim().length === 0) {
      onRemove(section.id);
      return;
    }
    setConfirmingRemove(true);
  };

  return (
    <article className="bg-[#FFFDF8] border border-[#D8CFC0] rounded-lg p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <input
            type="text"
            value={section.category}
            onChange={(e) => onChangeCategory(section.id, e.target.value)}
            aria-label="Section category"
            placeholder="Section title"
            className="chronicle-focus font-serif text-[16px] font-semibold text-[#231F1A] bg-transparent border-b border-transparent focus:border-[#D8CFC0] px-1 py-0.5 min-w-0 flex-1 outline-none"
          />
          <span className="font-mono text-[12px] text-[#6C6257] shrink-0">
            {section.timestamp}
          </span>
        </div>

        {canRemove && !confirmingRemove && (
          <button
            type="button"
            onClick={handleRemoveClick}
            aria-label="Remove section"
            className="chronicle-focus min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 px-2 py-1 rounded text-[12px] font-medium text-[#6C6257] hover:text-[#9E2A2B] hover:bg-[#F2DFDB]/60 transition-colors cursor-pointer shrink-0"
          >
            Remove
          </button>
        )}

        {canRemove && confirmingRemove && (
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[12px] font-semibold text-[#9E2A2B]">
              Remove?
            </span>
            <button
              type="button"
              onClick={() => onRemove(section.id)}
              className="chronicle-focus min-h-[44px] lg:min-h-0 px-2.5 py-1 rounded text-[12px] font-semibold bg-[#9E2A2B] text-white hover:bg-[#7F2021] transition-colors cursor-pointer"
            >
              Confirm Remove
            </button>
            <button
              type="button"
              onClick={() => setConfirmingRemove(false)}
              className="chronicle-focus min-h-[44px] lg:min-h-0 px-2.5 py-1 rounded text-[12px] font-medium bg-[#FBF8F1] text-[#231F1A] border border-[#D8CFC0] hover:border-[#8C3B2B] transition-colors cursor-pointer"
            >
              Keep Section
            </button>
          </div>
        )}
      </div>

      <textarea
        value={section.content}
        onChange={(e) => onChangeContent(section.id, e.target.value)}
        aria-label={`${section.category || 'Entry'} content`}
        placeholder="Write freely — thoughts, events, or technical notes..."
        rows={4}
        className="chronicle-focus w-full bg-transparent font-serif text-[16px] leading-[1.65] text-[#231F1A] placeholder:text-[#6C6257]/70 resize-y min-h-[96px] p-1 rounded outline-none"
      />
    </article>
  );
};
