package com.example.diary.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.converter.BeanOutputConverter;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.stereotype.Service;

import com.example.diary.dto.ContextSourceCitation;
import com.example.diary.dto.DiaryQueryResponse;
import com.example.diary.dto.SearchIntent;
import com.example.diary.entity.AggregatedNoteSummary;
import com.example.diary.entity.DailyUserNote;
import com.example.diary.repository.AggregatedNoteSummaryRepository;
import com.example.diary.repository.DailyNoteSummaryRepository;
import com.example.diary.repository.DailyUserNoteRepository;

@Service
public class DiarySearchService {

    private static final Logger log = LoggerFactory.getLogger(DiarySearchService.class);

    private final DailyUserNoteRepository dailyUserNoteRepository;
    private final DailyNoteSummaryRepository dailyNoteSummaryRepository;
    private final AggregatedNoteSummaryRepository aggregatedSummaryRepository;
    private final ChatClient chatClient;
    private final VectorStore vectorStore;

    public DiarySearchService(
            DailyUserNoteRepository dailyUserNoteRepository,
            DailyNoteSummaryRepository dailyNoteSummaryRepository,
            AggregatedNoteSummaryRepository aggregatedSummaryRepository,
            ChatClient.Builder chatClientBuilder,
            VectorStore vectorStore) {
        this.dailyUserNoteRepository = dailyUserNoteRepository;
        this.dailyNoteSummaryRepository = dailyNoteSummaryRepository;
        this.aggregatedSummaryRepository = aggregatedSummaryRepository;
        this.chatClient = chatClientBuilder.build();
        this.vectorStore = vectorStore;
    }

    /**
     * Feature 4: Automated "On This Day"
     */
    public List<DailyUserNote> getOnThisDayNotes(LocalDate today) {
        List<LocalDate> historicalDates = List.of(
                today.minusYears(1),
                today.minusYears(2),
                today.minusYears(5));
        return dailyUserNoteRepository.findByNoteDateIn(historicalDates);
    }

    /**
     * Feature 8: Time-Based Retrieval (Bypass Vector Search)
     */
    public List<DailyUserNote> getTimeBasedNotes(LocalDate start, LocalDate end) {
        return dailyUserNoteRepository.findByNoteDateBetween(start, end);
    }

    /**
     * Main AI Query Entry Point with Precision Routing, Source Attribution, and Synthesis.
     */
    public DiaryQueryResponse askDiary(String userQuery) {
        if (userQuery == null || userQuery.isBlank()) {
            return new DiaryQueryResponse(
                    "Please enter a question to search your diary.",
                    DiaryQueryResponse.QueryRoute.SEMANTIC_POINT_FACT,
                    List.of(),
                    List.of()
            );
        }

        // 1. Layer 1: Classify intent with precision router
        SearchIntent intent = routeQuery(userQuery);
        SearchIntent.RouteType routeType = intent.route() != null
                ? intent.route()
                : SearchIntent.RouteType.SEMANTIC_POINT_FACT;

        List<ContextSourceCitation> citations = new ArrayList<>();
        StringBuilder contextBuilder = new StringBuilder();

        DiaryQueryResponse.QueryRoute responseRoute;

        switch (routeType) {
            case EXACT_TIMEFRAME -> {
                responseRoute = DiaryQueryResponse.QueryRoute.EXACT_TIMEFRAME;
                LocalDate start = intent.startDate();
                LocalDate end = intent.endDate();
                if (start != null && end == null) {
                    end = start;
                } else if (start == null && end != null) {
                    start = end.minusDays(7);
                } else if (start == null) {
                    end = LocalDate.now();
                    start = end.minusDays(7);
                }
                if (start.isAfter(end)) {
                    LocalDate tmp = start;
                    start = end;
                    end = tmp;
                }

                List<DailyUserNote> notes = dailyUserNoteRepository.findByNoteDateBetween(start, end);
                appendDailyNotes(notes, citations, contextBuilder);
            }
            case BEHAVIORAL_PATTERN -> {
                responseRoute = DiaryQueryResponse.QueryRoute.BEHAVIORAL_PATTERN;
                LocalDate now = LocalDate.now();
                LocalDate start = now.minusMonths(6).withDayOfMonth(1);
                List<AggregatedNoteSummary> monthlySummaries = aggregatedSummaryRepository
                        .findByTypeAndStartDateBetween(AggregatedNoteSummary.SummaryType.MONTHLY, start, now);
                appendAggregatedSummaries(monthlySummaries, "Monthly Summary",
                        ContextSourceCitation.SourceType.MONTHLY_SUMMARY, citations, contextBuilder);

                // Supplement with semantic search for patterns/habits
                String searchPrompt = firstNonBlank(intent.searchTerms(), userQuery);
                List<Document> docs = safeSimilaritySearch(
                        SearchRequest.builder().query(searchPrompt).topK(4).build());
                for (Document doc : docs) {
                    addVectorDocCitation(doc, citations, contextBuilder);
                }

                if (citations.isEmpty()) {
                    List<DailyUserNote> recentNotes = dailyUserNoteRepository
                            .findByNoteDateBetween(now.minusMonths(1), now);
                    appendDailyNotes(recentNotes.stream().limit(15).toList(), citations, contextBuilder);
                }
            }
            case LONGITUDINAL_REFLECTION -> {
                responseRoute = DiaryQueryResponse.QueryRoute.LONGITUDINAL_REFLECTION;
                int targetYear = intent.targetYear() != null ? intent.targetYear() : LocalDate.now().getYear();
                LocalDate startOfYear = LocalDate.of(targetYear, 1, 1);
                LocalDate endOfYear = LocalDate.of(targetYear, 12, 31);

                // Macro Layer: Fetch monthly summaries and yearly summary for that year
                List<AggregatedNoteSummary> monthlySummaries = aggregatedSummaryRepository
                        .findByTypeAndStartDateBetween(AggregatedNoteSummary.SummaryType.MONTHLY, startOfYear, endOfYear);
                appendAggregatedSummaries(monthlySummaries, "Macro Summary",
                        ContextSourceCitation.SourceType.MONTHLY_SUMMARY, citations, contextBuilder);

                List<AggregatedNoteSummary> yearlySummaries = aggregatedSummaryRepository
                        .findByTypeAndStartDateBetween(AggregatedNoteSummary.SummaryType.YEARLY, startOfYear, endOfYear);
                appendAggregatedSummaries(yearlySummaries, "Yearly Summary",
                        ContextSourceCitation.SourceType.YEARLY_SUMMARY, citations, contextBuilder);

                // Micro Layer: Semantic search specifically targeting the reflection theme
                String theme = firstNonBlank(intent.reflectionTheme(), userQuery);
                List<Document> semanticDocs = safeSimilaritySearch(
                        SearchRequest.builder().query(theme).topK(6).build());

                for (Document doc : semanticDocs) {
                    Map<String, Object> metadata = doc.getMetadata();
                    Object dateObj = metadata != null ? metadata.get("entry_date") : null;
                    if (dateObj == null || dateObj.toString().startsWith(String.valueOf(targetYear))) {
                        addVectorDocCitation(doc, citations, contextBuilder);
                    }
                }

                if (citations.isEmpty()) {
                    List<DailyUserNote> yearNotes = dailyUserNoteRepository
                            .findByNoteDateBetween(startOfYear, endOfYear);
                    appendDailyNotes(yearNotes.stream().limit(15).toList(), citations, contextBuilder);
                }
            }
            default -> { // SEMANTIC_POINT_FACT
                responseRoute = DiaryQueryResponse.QueryRoute.SEMANTIC_POINT_FACT;
                String queryText = firstNonBlank(intent.searchTerms(), userQuery);
                SearchRequest.Builder builder = SearchRequest.builder().query(queryText).topK(5);

                boolean hasCategoryFilter = intent.category() != null && !intent.category().isBlank();
                if (hasCategoryFilter) {
                    FilterExpressionBuilder b = new FilterExpressionBuilder();
                    builder.filterExpression(b.eq("category", intent.category().trim()).build());
                }

                List<Document> semanticDocs = safeSimilaritySearch(builder.build());
                // Categories are free-text in UI ("General", etc.); retry unfiltered if strict category match returns nothing
                if (semanticDocs.isEmpty() && hasCategoryFilter) {
                    semanticDocs = safeSimilaritySearch(
                            SearchRequest.builder().query(queryText).topK(5).build());
                }

                for (Document doc : semanticDocs) {
                    addVectorDocCitation(doc, citations, contextBuilder);
                }

                // Relational DB keyword fallback when vector store is empty, unindexed, or unavailable
                if (citations.isEmpty()) {
                    List<DailyUserNote> dbMatches = searchNotesInDbFallback(queryText, userQuery);
                    appendDailyNotes(dbMatches, citations, contextBuilder);
                }
            }
        }

        // Layer 3: Synthesize with LLM
        return synthesizeAnswer(userQuery, contextBuilder.toString(), responseRoute, citations);
    }

    private List<Document> safeSimilaritySearch(SearchRequest request) {
        try {
            List<Document> docs = vectorStore.similaritySearch(request);
            return docs != null ? docs : List.of();
        } catch (Exception e) {
            log.warn("VectorStore similaritySearch failed for query '{}': {}", request.getQuery(), e.getMessage());
            return List.of();
        }
    }

    private List<DailyUserNote> searchNotesInDbFallback(String queryText, String rawUserQuery) {
        Map<Long, DailyUserNote> unique = new LinkedHashMap<>();
        collectDbKeywordMatches(queryText, unique);
        if (unique.isEmpty() && !rawUserQuery.equals(queryText)) {
            collectDbKeywordMatches(rawUserQuery, unique);
        }
        if (unique.isEmpty()) {
            for (String token : queryText.split("\\s+")) {
                String cleaned = token.replaceAll("[^a-zA-Z0-9_-]", "");
                if (cleaned.length() >= 3) {
                    collectDbKeywordMatches(cleaned, unique);
                    if (unique.size() >= 10) {
                        break;
                    }
                }
            }
        }
        return unique.values().stream().limit(10).toList();
    }

    private void collectDbKeywordMatches(String keyword, Map<Long, DailyUserNote> unique) {
        if (keyword == null || keyword.isBlank()) {
            return;
        }
        List<DailyUserNote> matches = dailyUserNoteRepository
                .findTop10ByContentContainingIgnoreCaseOrCategoryContainingIgnoreCaseOrderByNoteDateDesc(
                        keyword.trim(), keyword.trim());
        for (DailyUserNote note : matches) {
            if (note.getId() != null) {
                unique.putIfAbsent(note.getId(), note);
            }
        }
    }

    private void appendDailyNotes(
            List<DailyUserNote> notes,
            List<ContextSourceCitation> citations,
            StringBuilder contextBuilder) {
        for (DailyUserNote note : notes) {
            citations.add(new ContextSourceCitation(
                    note.getId(),
                    note.getNoteDate(),
                    note.getCategory(),
                    ContextSourceCitation.SourceType.DAILY_NOTE,
                    snippet(note.getContent(), 160)
            ));
            contextBuilder.append(String.format("[Source: Note ID=%d, Date=%s, Category=%s]\n%s\n\n",
                    note.getId(), note.getNoteDate(), note.getCategory(), note.getContent()));
        }
    }

    private void appendAggregatedSummaries(
            List<AggregatedNoteSummary> summaries,
            String label,
            ContextSourceCitation.SourceType sourceType,
            List<ContextSourceCitation> citations,
            StringBuilder contextBuilder) {
        for (AggregatedNoteSummary agg : summaries) {
            citations.add(new ContextSourceCitation(
                    null,
                    agg.getStartDate(),
                    "aggregated_summary",
                    sourceType,
                    snippet(agg.getSummaryText(), 160)
            ));
            contextBuilder.append(String.format("[Source: %s %s to %s]\n%s\n\n",
                    label, agg.getStartDate(), agg.getEndDate(), agg.getSummaryText()));
        }
    }

    private void addVectorDocCitation(Document doc, List<ContextSourceCitation> citations, StringBuilder contextBuilder) {
        Map<String, Object> metadata = doc.getMetadata() != null ? doc.getMetadata() : Map.of();

        Long noteId = null;
        Object idVal = metadata.get("note_id");
        if (idVal instanceof Number n) {
            noteId = n.longValue();
        } else if (idVal != null) {
            try { noteId = Long.parseLong(idVal.toString()); } catch (Exception ignored) {}
        }

        LocalDate date = null;
        Object dateVal = metadata.get("entry_date");
        if (dateVal != null) {
            try { date = LocalDate.parse(dateVal.toString()); } catch (Exception ignored) {}
        }

        Object catVal = metadata.get("category");
        String category = catVal != null ? catVal.toString() : "personal";
        String text = doc.getText() != null ? doc.getText() : "";

        citations.add(new ContextSourceCitation(
                noteId,
                date,
                category,
                ContextSourceCitation.SourceType.RAW_NOTE_CHUNK,
                snippet(text, 160)
        ));

        contextBuilder.append(String.format("[Source: Vector Chunk, Note ID=%s, Date=%s, Category=%s]\n%s\n\n",
                noteId != null ? noteId : "N/A", date != null ? date : "N/A", category, text));
    }

    private DiaryQueryResponse synthesizeAnswer(
            String userQuery,
            String context,
            DiaryQueryResponse.QueryRoute route,
            List<ContextSourceCitation> citations) {

        if (context.isBlank()) {
            return new DiaryQueryResponse(
                    "No relevant diary notes or summaries were found matching your query.",
                    route,
                    List.of(),
                    List.of()
            );
        }

        String prompt = """
                You are an empathetic, insightful personal AI diary assistant.
                The user has asked the following query about their life, habits, thoughts, or past entries:
                "%s"

                Here is the verified context retrieved from their diary notes and summaries:
                ---
                %s
                ---

                Instructions:
                1. Provide a direct, compassionate, and evidence-backed answer to the user's query.
                2. Explicitly cite dates and context when making claims (e.g. "On March 14, 2025...").
                3. Extract 2-4 key recurring themes or takeaways.
                4. Keep the answer concise and well-structured.
                """.formatted(userQuery, context);

        String answer = chatClient.prompt(prompt).call().content();
        if (answer == null || answer.isBlank()) {
            answer = "Relevant diary entries were found, but the AI could not generate a summary.";
        }

        // Extract high-level themes from citations/answer
        List<String> keyThemes = citations.stream()
                .map(ContextSourceCitation::sourceCategory)
                .filter(c -> c != null && !c.isBlank())
                .distinct()
                .limit(4)
                .toList();

        return new DiaryQueryResponse(answer, route, keyThemes, citations);
    }

    /**
     * Precision Query Router (Layer 1)
     */
    private SearchIntent routeQuery(String query) {
        BeanOutputConverter<SearchIntent> converter = new BeanOutputConverter<>(SearchIntent.class);

        String prompt = """
                You are a precision diary query classifier.
                Current date: %s

                Analyze the following query and classify it into EXACTLY ONE route:
                1. EXACT_TIMEFRAME: The user asks for notes on a specific date or short time window (< 7 days) without deep reflection.
                   Examples: "What did I write yesterday?", "Notes on 2024-05-12", "What did I do last Friday?"
                2. SEMANTIC_POINT_FACT: The user looks up a specific event, person, project, place, or concept.
                   Examples: "What did I write about project Orion?", "Where did I travel in Japan?", "Gym workout notes"
                3. BEHAVIORAL_PATTERN: The user asks about ongoing habits, self-improvement, behavioral trends across time without focusing on a single past year.
                   Examples: "How should I improve based on my patterns?", "Am I being more disciplined lately?", "What are my recurring bad habits?"
                4. LONGITUDINAL_REFLECTION: The user asks a deep retrospective across a wide period (e.g., a specific year, several months, quarters) regarding feelings, mistakes, growth, or shortcomings.
                   Examples: "Tell me what are the shortcomings during 2025", "In year 2024 was I desperate?", "Where was I wrong in the last 2 months?"

                Important Rules:
                - Do NOT classify normal fact searches as LONGITUDINAL_REFLECTION.
                - Extract targetYear if a specific year is mentioned (e.g., 2024, 2025).
                - Extract startDate and endDate (YYYY-MM-DD) if date range or specific dates are given.
                - Only extract category if the user explicitly names a note section/category; otherwise leave category null.

                Query: %s

                %s
                """.formatted(LocalDate.now(), query, converter.getFormat());

        try {
            // Pass pre-formatted prompt directly without PromptTemplate so JSON schema braces '{...}' are not parsed as template placeholders
            String response = chatClient.prompt(prompt).call().content();
            SearchIntent parsed = response != null ? converter.convert(response) : null;
            if (parsed != null && parsed.route() != null) {
                return parsed;
            }
        } catch (Exception e) {
            log.warn("Query routing failed for '{}', falling back to SEMANTIC_POINT_FACT: {}", query, e.getMessage());
        }

        return new SearchIntent(
                SearchIntent.RouteType.SEMANTIC_POINT_FACT,
                null, null, null, null, query, null
        );
    }

    private String firstNonBlank(String candidate, String fallback) {
        return (candidate != null && !candidate.isBlank()) ? candidate : fallback;
    }

    private String snippet(String text, int maxLen) {
        if (text == null) return "";
        String clean = text.replaceAll("\\s+", " ").trim();
        return clean.length() <= maxLen ? clean : clean.substring(0, maxLen) + "...";
    }
}
