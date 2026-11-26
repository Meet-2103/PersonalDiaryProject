import React from 'react';
import { DailyUserNote, NoteSectionDto } from '../api/notesApi';
import { DraftSection, EntrySectionCard } from './EntrySectionCard';
import { SavedNoteCard } from './SavedNoteCard';

interface EntryEditorPaneProps {
  activeDate: string;
  todayIso: string;
  savedNotes: DailyUserNote[];
  isLoadingNotes: boolean;
  loadNotesError: string | null;
  sections: DraftSection[];
  isSaving: boolean;
  validationError: string | null;
  saveError: string | null;
  onAddSection: () => void;
  onChangeCategory: (id: string, category: string) => void;
  onChangeContent: (id: string, content: string) => void;
  onRemoveSection: (id: string) => void;
  onSaveNewNotes: () => void;
  onUpdateSavedNote: (id: number, payload: NoteSectionDto) => Promise<void>;
  onDeleteSavedNote: (id: number) => Promise<void>;
  onRetryLoadNotes: () => void;
  onEditorFocusKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void;
}

function formatDateHeading(isoDate: string, todayIso: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  const formatted = dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return isoDate === todayIso ? `Today · ${formatted}` : formatted;
}

export const EntryEditorPane: React.FC<EntryEditorPaneProps> = ({
  activeDate,
  todayIso,
  savedNotes,
  isLoadingNotes,
  loadNotesError,
  sections,
  isSaving,
  validationError,
  saveError,
  onAddSection,
  onChangeCategory,
  onChangeContent,
  onRemoveSection,
  onSaveNewNotes,
  onUpdateSavedNote,
  onDeleteSavedNote,
  onRetryLoadNotes,
  onEditorFocusKeyDown,
}) => {
  return (
    <main
      aria-label="Diary entry editor"
      onKeyDown={onEditorFocusKeyDown}
      className="bg-[#FBF8F1] border-r border-[#D8CFC0] px-6 py-6 lg:px-8 h-full overflow-y-auto flex flex-col gap-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D8CFC0]">
        <div className="flex items-baseline gap-3">
          <h2 className="font-serif text-[24px] leading-[1.2] font-semibold text-[#231F1A]">
            {formatDateHeading(activeDate, todayIso)}
          </h2>
          <span className="font-mono text-[12px] text-[#8C3B2B] font-semibold">
            {activeDate}
          </span>
        </div>
      </div>

      {/* Saved Notes for Selected Day */}
      <section aria-label="Saved notes for selected day" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[12px] uppercase tracking-[0.08em] font-semibold text-[#6C6257]">
            Saved Notes ({savedNotes.length})
          </h3>
        </div>

        {isLoadingNotes && (
          <div className="rounded-lg border border-[#D8CFC0] bg-[#FFFDF8] p-4 text-[14px] text-[#6C6257]">
            Loading notes for {activeDate}…
          </div>
        )}

        {loadNotesError && (
          <div
            role="alert"
            className="rounded-lg border border-[#9E2A2B]/40 bg-[#F2DFDB] px-4 py-3 flex items-center justify-between gap-2 text-[14px] text-[#9E2A2B]"
          >
            <span>{loadNotesError}</span>
            <button
              type="button"
              onClick={onRetryLoadNotes}
              className="chronicle-focus rounded px-3 py-1 text-[12px] font-semibold bg-[#9E2A2B] text-white cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoadingNotes && !loadNotesError && savedNotes.length === 0 && (
          <div className="rounded-lg border border-dashed border-[#D8CFC0] bg-[#FFFDF8] p-4 text-[14px] text-[#6C6257]">
            No saved notes for {activeDate} yet. Write a new note below.
          </div>
        )}

        {!isLoadingNotes &&
          savedNotes.map((note) => (
            <SavedNoteCard
              key={note.id}
              note={note}
              onUpdate={onUpdateSavedNote}
              onDelete={onDeleteSavedNote}
            />
          ))}
      </section>

      {/* New Note Composer */}
      <section aria-label="Add new notes" className="flex flex-col gap-3 pt-4 border-t border-[#D8CFC0]">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[12px] uppercase tracking-[0.08em] font-semibold text-[#6C6257]">
            Add New Note
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onAddSection}
              className="chronicle-focus rounded px-3 py-1.5 text-[12px] font-medium bg-[#FBF8F1] text-[#231F1A] border border-[#D8CFC0] hover:border-[#8C3B2B] hover:text-[#8C3B2B] cursor-pointer"
            >
              + Add Section
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={onSaveNewNotes}
              className="chronicle-focus rounded px-3.5 py-1.5 text-[12px] font-semibold bg-[#8C3B2B] text-white hover:bg-[#743022] disabled:opacity-60 cursor-pointer"
            >
              {isSaving ? 'Saving…' : 'Save Note'}
            </button>
          </div>
        </div>

        {validationError && (
          <div
            role="alert"
            className="rounded-lg border border-[#8C3B2B]/40 bg-[#F2DFDB] px-4 py-3 text-[14px] text-[#8C3B2B] font-medium"
          >
            {validationError}
          </div>
        )}

        {saveError && (
          <div
            role="alert"
            className="rounded-lg border border-[#9E2A2B]/40 bg-[#F2DFDB] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[14px] text-[#9E2A2B]"
          >
            <p className="font-medium">{saveError}</p>
            <button
              type="button"
              disabled={isSaving}
              onClick={onSaveNewNotes}
              className="chronicle-focus rounded px-3 py-1 text-[12px] font-semibold bg-[#9E2A2B] text-white hover:bg-[#7F2021] disabled:opacity-60 cursor-pointer shrink-0"
            >
              {isSaving ? 'Saving…' : 'Retry Save'}
            </button>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {sections.map((section) => (
            <EntrySectionCard
              key={section.id}
              section={section}
              canRemove={sections.length > 1}
              onChangeCategory={onChangeCategory}
              onChangeContent={onChangeContent}
              onRemove={onRemoveSection}
            />
          ))}
        </div>
      </section>
    </main>
  );
};
