import React, { useState } from 'react';
import { DailyUserNote, NoteSectionDto } from '../api/notesApi';

interface SavedNoteCardProps {
  note: DailyUserNote;
  onUpdate: (id: number, payload: NoteSectionDto) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

function formatTime(note: DailyUserNote): string {
  const raw = note.createdAt || note.clientTimestamp;
  if (!raw) return '';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const SavedNoteCard: React.FC<SavedNoteCardProps> = ({
  note,
  onUpdate,
  onDelete,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editCategory, setEditCategory] = useState(note.category);
  const [editContent, setEditContent] = useState(note.content);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSaveEdit = async () => {
    if (!editContent.trim()) {
      setError('Note content cannot be empty.');
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      await onUpdate(note.id, {
        category: editCategory.trim() || 'General',
        content: editContent.trim(),
      });
      setIsEditing(false);
    } catch {
      setError('Could not update note. Check backend connection and retry.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setError(null);
    setIsDeleting(true);
    try {
      await onDelete(note.id);
    } catch {
      setError('Could not delete note. Check backend connection and retry.');
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  };

  if (isEditing) {
    return (
      <article className="rounded-lg border border-[#8C3B2B] bg-[#FFFDF8] p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <input
            type="text"
            aria-label="Edit note title or category"
            value={editCategory}
            onChange={(e) => setEditCategory(e.target.value)}
            placeholder="Category or title..."
            className="chronicle-focus flex-1 bg-transparent font-serif text-[16px] font-semibold text-[#231F1A] border-b border-[#D8CFC0] pb-1"
          />
          <span className="font-mono text-[12px] text-[#6C6257]">
            #{note.id}
          </span>
        </div>

        <textarea
          aria-label="Edit note content"
          value={editContent}
          onChange={(e) => setEditContent(e.target.value)}
          rows={4}
          className="chronicle-focus w-full resize-y bg-[#FBF8F1] rounded border border-[#D8CFC0] p-2.5 font-serif text-[16px] leading-[1.6] text-[#231F1A]"
        />

        {error && (
          <p role="alert" className="text-[12px] text-[#9E2A2B] font-medium">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => {
              setIsEditing(false);
              setEditCategory(note.category);
              setEditContent(note.content);
              setError(null);
            }}
            className="chronicle-focus rounded px-3 py-1.5 text-[12px] font-medium text-[#6C6257] border border-[#D8CFC0] hover:bg-[#EFEAE0] cursor-pointer"
          >
            Keep Original
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSaveEdit()}
            className="chronicle-focus rounded px-3 py-1.5 text-[12px] font-semibold bg-[#8C3B2B] text-white hover:bg-[#743022] disabled:opacity-60 cursor-pointer"
          >
            {isSaving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-lg border border-[#D8CFC0] bg-[#FFFDF8] p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-serif text-[16px] font-semibold text-[#231F1A] truncate">
            {note.category}
          </span>
          {formatTime(note) && (
            <span className="font-mono text-[12px] text-[#6C6257] bg-[#EFEAE0] px-2 py-0.5 rounded shrink-0">
              {formatTime(note)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!confirmDelete ? (
            <>
              <button
                type="button"
                aria-label={`Edit note ${note.category}`}
                onClick={() => {
                  setEditCategory(note.category);
                  setEditContent(note.content);
                  setIsEditing(true);
                }}
                className="chronicle-focus rounded px-2.5 py-1 text-[12px] font-medium text-[#6C6257] border border-[#D8CFC0] hover:border-[#8C3B2B] hover:text-[#8C3B2B] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                aria-label={`Delete note ${note.category}`}
                onClick={() => setConfirmDelete(true)}
                className="chronicle-focus rounded px-2.5 py-1 text-[12px] font-medium text-[#6C6257] border border-[#D8CFC0] hover:border-[#9E2A2B] hover:text-[#9E2A2B] cursor-pointer"
              >
                Delete
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] text-[#9E2A2B] font-medium">
                Delete?
              </span>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="chronicle-focus rounded px-2 py-1 text-[12px] font-semibold bg-[#9E2A2B] text-white hover:bg-[#7F2021] disabled:opacity-60 cursor-pointer"
              >
                {isDeleting ? 'Deleting…' : 'Confirm Delete'}
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setConfirmDelete(false)}
                className="chronicle-focus rounded px-2 py-1 text-[12px] text-[#6C6257] border border-[#D8CFC0] hover:bg-[#EFEAE0] cursor-pointer"
              >
                Keep Note
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="font-serif text-[16px] leading-[1.6] text-[#231F1A] whitespace-pre-wrap">
        {note.content}
      </p>

      {error && (
        <p role="alert" className="text-[12px] text-[#9E2A2B] font-medium">
          {error}
        </p>
      )}
    </article>
  );
};
