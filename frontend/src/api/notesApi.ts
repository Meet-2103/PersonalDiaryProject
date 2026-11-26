export interface NoteSectionDto {
  category: string;
  content: string;
}

export interface UserNoteBatchRequest {
  entryDate: string; // YYYY-MM-DD
  clientTimestamp: string; // ISO-8601
  timezone: string;
  sections: NoteSectionDto[];
}

export interface DailyUserNote {
  id: number;
  noteDate: string;
  clientTimestamp: string;
  timezone: string | null;
  category: string;
  content: string;
  createdAt: string | null;
}

export interface NoteDateOverview {
  date: string;
  count: number;
}

export type QueryRoute =
  | 'EXACT_TIMEFRAME'
  | 'SEMANTIC_POINT_FACT'
  | 'BEHAVIORAL_PATTERN'
  | 'LONGITUDINAL_REFLECTION';

export type CitationSourceType =
  | 'RAW_NOTE_CHUNK'
  | 'DAILY_NOTE'
  | 'MONTHLY_SUMMARY'
  | 'YEARLY_SUMMARY';

export interface ContextSourceCitation {
  noteId: number | null;
  date: string | null;
  sourceCategory: string;
  sourceType: CitationSourceType;
  excerpt: string;
}

export interface DiaryQueryResponse {
  answer: string;
  appliedRoute: QueryRoute;
  keyThemes: string[];
  sources: ContextSourceCitation[];
}

export interface DailyNoteSummary {
  id: number;
  summaryDate: string;
  highs: string | null;
  targetCompletions: string | null;
  insights: string | null;
  fullSummaryText: string;
  generatedAt: string | null;
}

export type AggregatedSummaryType = 'WEEKLY' | 'MONTHLY' | 'YEARLY';

export interface AggregatedNoteSummary {
  id: number;
  type: AggregatedSummaryType;
  startDate: string;
  endDate: string;
  summaryText: string;
  generatedAt: string | null;
}

export interface BackfillResponse {
  year: number;
  dailySummariesCreated: number;
  monthlySummariesCreated: number;
  yearlySummaryCreated: boolean;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function parseJsonOrNull<T>(response: Response): Promise<T | null> {
  const text = await response.text();
  if (!text) {
    return null;
  }
  return JSON.parse(text) as T;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Request failed with status ${response.status}`
    );
  }
  return (await response.json()) as T;
}

async function requestNullableJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Request failed with status ${response.status}`
    );
  }
  return parseJsonOrNull<T>(response);
}

export async function saveNotes(payload: UserNoteBatchRequest): Promise<DailyUserNote[]> {
  return requestJson<DailyUserNote[]>('/api/v1/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function fetchAvailableDates(): Promise<NoteDateOverview[]> {
  return requestJson<NoteDateOverview[]>('/api/v1/notes/dates');
}

export async function fetchNotesByDate(date: string): Promise<DailyUserNote[]> {
  return requestJson<DailyUserNote[]>(
    `/api/v1/notes?date=${encodeURIComponent(date)}`
  );
}

export async function updateNote(
  id: number,
  payload: NoteSectionDto
): Promise<DailyUserNote> {
  return requestJson<DailyUserNote>(`/api/v1/notes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function deleteNote(id: number): Promise<void> {
  const response = await fetch(`/api/v1/notes/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Request failed with status ${response.status}`
    );
  }
}

export async function fetchProactivePrompt(): Promise<string> {
  const response = await fetch('/api/v1/notes/prompt-me');
  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Request failed with status ${response.status}`
    );
  }
  return response.text();
}

export async function fetchOnThisDay(date?: string): Promise<DailyUserNote[]> {
  const params = date ? `?date=${encodeURIComponent(date)}` : '';
  return requestJson<DailyUserNote[]>(`/api/v1/notes/on-this-day${params}`);
}

export async function searchNotes(query: string): Promise<DiaryQueryResponse> {
  return requestJson<DiaryQueryResponse>(
    `/api/v1/notes/search?query=${encodeURIComponent(query)}`
  );
}

export async function generateDailySummary(date?: string): Promise<DailyNoteSummary | null> {
  const params = date ? `?date=${encodeURIComponent(date)}` : '';
  return requestNullableJson<DailyNoteSummary>(`/api/v1/notes/summaries/daily${params}`, {
    method: 'POST',
  });
}

export async function generateMonthlySummary(
  year: number,
  month: number
): Promise<AggregatedNoteSummary | null> {
  const params = new URLSearchParams({
    year: String(year),
    month: String(month),
  });
  return requestNullableJson<AggregatedNoteSummary>(
    `/api/v1/notes/summaries/monthly?${params.toString()}`,
    { method: 'POST' }
  );
}

export async function generateYearlySummary(
  year: number
): Promise<AggregatedNoteSummary | null> {
  const params = new URLSearchParams({ year: String(year) });
  return requestNullableJson<AggregatedNoteSummary>(
    `/api/v1/notes/summaries/yearly?${params.toString()}`,
    { method: 'POST' }
  );
}

export async function backfillYearSummaries(year: number): Promise<BackfillResponse> {
  const params = new URLSearchParams({ year: String(year) });
  return requestJson<BackfillResponse>(
    `/api/v1/notes/summaries/backfill?${params.toString()}`,
    { method: 'POST' }
  );
}
