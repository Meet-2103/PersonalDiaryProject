import React, { useCallback, useEffect, useState } from 'react';
import {
  DailyUserNote,
  deleteNote,
  fetchAvailableDates,
  fetchNotesByDate,
  NoteDateOverview,
  NoteSectionDto,
  saveNotes,
  updateNote,
} from './api/notesApi';
import { AiMemoryPane } from './components/AiMemoryPane';
import { ArchiveRail } from './components/ArchiveRail';
import { ChronicleHeader, SaveStatus } from './components/ChronicleHeader';
import { EntryEditorPane } from './components/EntryEditorPane';
import { DraftSection } from './components/EntrySectionCard';
import { MobilePane, MobilePaneTabs } from './components/MobilePaneTabs';

function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCurrentTimeHHmm(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function createDraftSection(category = 'Note'): DraftSection {
  return {
    id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category,
    content: '',
    timestamp: getCurrentTimeHHmm(),
  };
}

export function App() {
  const todayIso = getTodayIso();
  const [activePane, setActivePane] = useState<MobilePane>('journal');
  const [activeDate, setActiveDate] = useState<string>(todayIso);

  const [availableDates, setAvailableDates] = useState<NoteDateOverview[]>([]);
  const [isLoadingDates, setIsLoadingDates] = useState<boolean>(true);

  const [savedNotes, setSavedNotes] = useState<DailyUserNote[]>([]);
  const [isLoadingNotes, setIsLoadingNotes] = useState<boolean>(true);
  const [loadNotesError, setLoadNotesError] = useState<string | null>(null);

  const [sections, setSections] = useState<DraftSection[]>(() => [
    createDraftSection('Note'),
  ]);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [saveStatusMessage, setSaveStatusMessage] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const refreshDates = useCallback(async () => {
    setIsLoadingDates(true);
    try {
      const dates = await fetchAvailableDates();
      setAvailableDates(dates);
    } catch {
      // Keep existing dates list if refresh fails
    } finally {
      setIsLoadingDates(false);
    }
  }, []);

  const loadNotesForDate = useCallback(async (date: string) => {
    setIsLoadingNotes(true);
    setLoadNotesError(null);
    try {
      const notes = await fetchNotesByDate(date);
      setSavedNotes(notes);
    } catch {
      setLoadNotesError(
        `Could not load saved notes for ${date}. Check that the backend is running on :8080.`
      );
    } finally {
      setIsLoadingNotes(false);
    }
  }, []);

  useEffect(() => {
    void refreshDates();
  }, [refreshDates]);

  useEffect(() => {
    void loadNotesForDate(activeDate);
  }, [activeDate, loadNotesForDate]);

  const handleAddSection = useCallback(() => {
    setSections((prev) => [...prev, createDraftSection('Note')]);
    setValidationError(null);
  }, []);

  const handleChangeCategory = useCallback((id: string, category: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, category } : s))
    );
  }, []);

  const handleChangeContent = useCallback((id: string, content: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, content } : s))
    );
    setValidationError(null);
  }, []);

  const handleRemoveSection = useCallback((id: string) => {
    setSections((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((s) => s.id !== id);
    });
  }, []);

  const handleSaveNote = useCallback(async () => {
    const nonEmpty = sections
      .filter((s) => s.content.trim().length > 0)
      .map((s) => ({
        category: s.category.trim() || 'General',
        content: s.content.trim(),
      }));

    if (nonEmpty.length === 0) {
      setValidationError(
        'Write at least one non-empty note before saving.'
      );
      return;
    }

    setValidationError(null);
    setSaveError(null);
    setSaveStatus('saving');
    setSaveStatusMessage('');

    try {
      await saveNotes({
        entryDate: activeDate,
        clientTimestamp: new Date().toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        sections: nonEmpty,
      });
      setSaveStatus('saved');
      setSaveStatusMessage('Saved to chronicle');
      setSections([createDraftSection('Note')]);
      await Promise.all([loadNotesForDate(activeDate), refreshDates()]);
    } catch {
      setSaveStatus('error');
      setSaveStatusMessage('Save failed');
      setSaveError(
        'Could not save your note to the server. Your text is safe in the editor — check the backend connection and click Save Note to retry.'
      );
    }
  }, [activeDate, loadNotesForDate, refreshDates, sections]);

  const handleUpdateSavedNote = useCallback(
    async (id: number, payload: NoteSectionDto) => {
      const updated = await updateNote(id, payload);
      setSavedNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
      setSaveStatus('saved');
      setSaveStatusMessage('Note updated');
    },
    []
  );

  const handleDeleteSavedNote = useCallback(
    async (id: number) => {
      await deleteNote(id);
      setSavedNotes((prev) => prev.filter((n) => n.id !== id));
      setSaveStatus('saved');
      setSaveStatusMessage('Note deleted');
      await refreshDates();
    },
    [refreshDates]
  );

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void handleSaveNote();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActivePane('ai');
        requestAnimationFrame(() => {
          const input = document.getElementById('chronicle-search-input');
          if (input instanceof HTMLInputElement) {
            input.focus();
            input.select();
          }
        });
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [handleSaveNote]);

  const handleEditorFocusKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'n'
      ) {
        e.preventDefault();
        handleAddSection();
      }
    },
    [handleAddSection]
  );

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#EFEAE0] text-[#231F1A] lg:overflow-hidden">
      <ChronicleHeader
        saveStatus={saveStatus}
        saveStatusMessage={saveStatusMessage}
        onSaveNote={() => void handleSaveNote()}
      />

      <MobilePaneTabs activePane={activePane} onSelectPane={setActivePane} />

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)_360px]">
        <div
          className={`${
            activePane === 'archive' ? 'block' : 'hidden'
          } lg:block min-h-0`}
        >
          <ArchiveRail
            activeDate={activeDate}
            todayIso={todayIso}
            availableDates={availableDates}
            isLoadingDates={isLoadingDates}
            onSelectDate={(date) => {
              setActiveDate(date);
              setActivePane('journal');
            }}
          />
        </div>

        <div
          className={`${
            activePane === 'journal' ? 'block' : 'hidden'
          } lg:block min-h-0`}
        >
          <EntryEditorPane
            activeDate={activeDate}
            todayIso={todayIso}
            savedNotes={savedNotes}
            isLoadingNotes={isLoadingNotes}
            loadNotesError={loadNotesError}
            sections={sections}
            isSaving={saveStatus === 'saving'}
            validationError={validationError}
            saveError={saveError}
            onAddSection={handleAddSection}
            onChangeCategory={handleChangeCategory}
            onChangeContent={handleChangeContent}
            onRemoveSection={handleRemoveSection}
            onSaveNewNotes={() => void handleSaveNote()}
            onUpdateSavedNote={handleUpdateSavedNote}
            onDeleteSavedNote={handleDeleteSavedNote}
            onRetryLoadNotes={() => void loadNotesForDate(activeDate)}
            onEditorFocusKeyDown={handleEditorFocusKeyDown}
          />
        </div>

        <div
          className={`${
            activePane === 'ai' ? 'block' : 'hidden'
          } lg:block min-h-0`}
        >
          <AiMemoryPane />
        </div>
      </div>
    </div>
  );
}

export default App;
