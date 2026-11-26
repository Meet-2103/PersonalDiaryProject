package com.example.diary.service;

import com.example.diary.entity.AggregatedNoteSummary;
import com.example.diary.entity.DailyNoteSummary;
import com.example.diary.entity.DailyUserNote;
import com.example.diary.repository.AggregatedNoteSummaryRepository;
import com.example.diary.repository.DailyNoteSummaryRepository;
import com.example.diary.repository.DailyUserNoteRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class NoteSummarizationService {

    private final DailyUserNoteRepository dailyUserNoteRepository;
    private final DailyNoteSummaryRepository dailyNoteSummaryRepository;
    private final AggregatedNoteSummaryRepository aggregatedSummaryRepository;
    private final ChatClient chatClient;

    public NoteSummarizationService(
            DailyUserNoteRepository dailyUserNoteRepository,
            DailyNoteSummaryRepository dailyNoteSummaryRepository,
            AggregatedNoteSummaryRepository aggregatedSummaryRepository,
            ChatClient.Builder chatClientBuilder) {
        this.dailyUserNoteRepository = dailyUserNoteRepository;
        this.dailyNoteSummaryRepository = dailyNoteSummaryRepository;
        this.aggregatedSummaryRepository = aggregatedSummaryRepository;
        this.chatClient = chatClientBuilder.build();
    }

    // =========================================================================
    // 1. DAILY SUMMARIES
    // =========================================================================

    /**
     * Daily Cron: Runs every day at 23:59.
     */
    @Scheduled(cron = "0 59 23 * * ?")
    public void scheduleDailySummary() {
        summarizeDay(LocalDate.now());
    }

    /**
     * Summarizes raw user notes for a specific calendar date into DailyNoteSummary.
     */
    @Transactional
    public Optional<DailyNoteSummary> summarizeDay(LocalDate date) {
        List<DailyUserNote> notes = dailyUserNoteRepository.findByNoteDate(date);
        if (notes.isEmpty()) {
            return Optional.empty();
        }

        String combinedNotes = notes.stream()
                .map(n -> "[" + n.getCategory() + "]: " + n.getContent())
                .collect(Collectors.joining("\n"));

        String prompt = """
                Analyze the following diary entries for date: %s
                Provide a structured summary highlighting:
                - Highs and key accomplishments
                - Struggles, mistakes, shortcomings, or friction points
                - Insights, lessons learned, and emotional state
                - A cohesive narrative summary of the day

                Notes:
                %s
                """.formatted(date, combinedNotes);

        String summaryText = chatClient.prompt(prompt).call().content();

        DailyNoteSummary dailySummary = dailyNoteSummaryRepository.findBySummaryDate(date)
                .orElse(new DailyNoteSummary());
        dailySummary.setSummaryDate(date);
        dailySummary.setFullSummaryText(summaryText);

        return Optional.of(dailyNoteSummaryRepository.save(dailySummary));
    }

    // =========================================================================
    // 2. WEEKLY SUMMARIES
    // =========================================================================

    /**
     * Weekly Cron: Runs every Sunday at 23:59 for the past 7 days.
     */
    @Scheduled(cron = "0 59 23 * * SUN")
    public void scheduleWeeklySummary() {
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(6);
        generateWeeklySummary(start, end);
    }

    /**
     * Generates a weekly rollup summary from daily summaries (or raw notes if daily summaries are missing).
     */
    @Transactional
    public Optional<AggregatedNoteSummary> generateWeeklySummary(LocalDate start, LocalDate end) {
        return generateAggregatedRollup(start, end, AggregatedNoteSummary.SummaryType.WEEKLY);
    }

    // =========================================================================
    // 3. MONTHLY SUMMARIES
    // =========================================================================

    /**
     * Monthly Cron: Runs on the 1st of every month at 00:05 to summarize the previous month.
     */
    @Scheduled(cron = "0 5 0 1 * ?")
    public void scheduleMonthlySummary() {
        LocalDate lastMonth = LocalDate.now().minusMonths(1);
        generateMonthlySummary(lastMonth.getYear(), lastMonth.getMonthValue());
    }

    /**
     * Generates a monthly summary for a specific year and month.
     */
    @Transactional
    public Optional<AggregatedNoteSummary> generateMonthlySummary(int year, int month) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.with(TemporalAdjusters.lastDayOfMonth());
        return generateAggregatedRollup(start, end, AggregatedNoteSummary.SummaryType.MONTHLY);
    }

    // =========================================================================
    // 4. YEARLY SUMMARIES
    // =========================================================================

    /**
     * Yearly Cron: Runs on January 1st at 00:15 to summarize the entire previous year.
     */
    @Scheduled(cron = "0 15 0 1 1 ?")
    public void scheduleYearlySummary() {
        int previousYear = LocalDate.now().minusYears(1).getYear();
        generateYearlySummary(previousYear);
    }

    /**
     * Generates a yearly summary for a given year by synthesizing the 12 monthly summaries.
     */
    @Transactional
    public Optional<AggregatedNoteSummary> generateYearlySummary(int year) {
        LocalDate startOfYear = LocalDate.of(year, 1, 1);
        LocalDate endOfYear = LocalDate.of(year, 12, 31);

        // Fetch all monthly summaries for this year
        List<AggregatedNoteSummary> monthlySummaries = aggregatedSummaryRepository
                .findByTypeAndStartDateBetween(AggregatedNoteSummary.SummaryType.MONTHLY, startOfYear, endOfYear);

        String contextText;
        if (!monthlySummaries.isEmpty()) {
            contextText = monthlySummaries.stream()
                    .map(m -> "Month (" + m.getStartDate() + " to " + m.getEndDate() + "):\n" + m.getSummaryText())
                    .collect(Collectors.joining("\n\n"));
        } else {
            // Fallback: check if we have daily summaries or raw notes
            List<DailyNoteSummary> dailySummaries = dailyNoteSummaryRepository.findBySummaryDateBetween(startOfYear, endOfYear);
            if (!dailySummaries.isEmpty()) {
                contextText = dailySummaries.stream()
                        .map(d -> "Date: " + d.getSummaryDate() + "\n" + d.getFullSummaryText())
                        .collect(Collectors.joining("\n\n"));
            } else {
                List<DailyUserNote> rawNotes = dailyUserNoteRepository.findByNoteDateBetween(startOfYear, endOfYear);
                if (rawNotes.isEmpty()) {
                    return Optional.empty();
                }
                contextText = rawNotes.stream()
                        .map(n -> "Date: " + n.getNoteDate() + " [" + n.getCategory() + "]: " + n.getContent())
                        .collect(Collectors.joining("\n"));
            }
        }

        String prompt = """
                You are conducting an in-depth YEARLY REFLECTION for the entire year %d.
                Based on the following aggregated monthly notes, produce a comprehensive annual synthesis:
                1. Major Milestones & High Points: What went well, key achievements.
                2. Recurring Shortcomings & Blind Spots: Where did the user stumble, what repeated mistakes occurred?
                3. Psychological & Emotional Evolution: Mindset shifts, burnout periods, resilience, and maturity.
                4. Strategic Advice for the Upcoming Year: Concrete improvements based on observed longitudinal patterns.

                Monthly Inputs for Year %d:
                %s
                """.formatted(year, year, contextText);

        String summaryText = chatClient.prompt(prompt).call().content();

        AggregatedNoteSummary yearlyAgg = aggregatedSummaryRepository
                .findByTypeAndStartDateAndEndDate(AggregatedNoteSummary.SummaryType.YEARLY, startOfYear, endOfYear)
                .orElse(new AggregatedNoteSummary());
        yearlyAgg.setType(AggregatedNoteSummary.SummaryType.YEARLY);
        yearlyAgg.setStartDate(startOfYear);
        yearlyAgg.setEndDate(endOfYear);
        yearlyAgg.setSummaryText(summaryText);

        return Optional.of(aggregatedSummaryRepository.save(yearlyAgg));
    }

    // =========================================================================
    // 5. GENERIC AGGREGATION ROLLUP (DAILY -> WEEKLY/MONTHLY)
    // =========================================================================

    private Optional<AggregatedNoteSummary> generateAggregatedRollup(
            LocalDate start, LocalDate end, AggregatedNoteSummary.SummaryType type) {

        List<DailyNoteSummary> dailySummaries = dailyNoteSummaryRepository.findBySummaryDateBetween(start, end);
        String contextText;

        if (!dailySummaries.isEmpty()) {
            contextText = dailySummaries.stream()
                    .map(d -> "Date " + d.getSummaryDate() + ":\n" + d.getFullSummaryText())
                    .collect(Collectors.joining("\n\n"));
        } else {
            // Fallback to raw notes if daily summaries have not been pre-computed
            List<DailyUserNote> notes = dailyUserNoteRepository.findByNoteDateBetween(start, end);
            if (notes.isEmpty()) {
                return Optional.empty();
            }
            contextText = notes.stream()
                    .map(n -> "Date " + n.getNoteDate() + " [" + n.getCategory() + "]: " + n.getContent())
                    .collect(Collectors.joining("\n"));
        }

        String prompt = """
                Synthesize the following diary entries between %s and %s into a %s summary.
                Identify recurring themes, challenges faced, emotional trends, and accomplishments:

                Diary Entries:
                %s
                """.formatted(start, end, type, contextText);

        String summaryText = chatClient.prompt(prompt).call().content();

        AggregatedNoteSummary agg = aggregatedSummaryRepository
                .findByTypeAndStartDateAndEndDate(type, start, end)
                .orElse(new AggregatedNoteSummary());
        agg.setType(type);
        agg.setStartDate(start);
        agg.setEndDate(end);
        agg.setSummaryText(summaryText);

        return Optional.of(aggregatedSummaryRepository.save(agg));
    }

    // =========================================================================
    // 6. ON-DEMAND BACKFILL ENGINE
    // =========================================================================

    /**
     * Backfills daily, monthly, and yearly summaries for an entire target year.
     */
    @Transactional
    public Map<String, Object> backfillSummariesForYear(int year) {
        LocalDate startOfYear = LocalDate.of(year, 1, 1);
        LocalDate endOfYear = LocalDate.of(year, 12, 31);

        // 1. Process all daily notes into DailyNoteSummary
        List<DailyUserNote> notes = dailyUserNoteRepository.findByNoteDateBetween(startOfYear, endOfYear);
        List<LocalDate> distinctDates = notes.stream().map(DailyUserNote::getNoteDate).distinct().sorted().toList();

        int dailyCreated = 0;
        for (LocalDate date : distinctDates) {
            if (dailyNoteSummaryRepository.findBySummaryDate(date).isEmpty()) {
                if (summarizeDay(date).isPresent()) {
                    dailyCreated++;
                }
            }
        }

        // 2. Generate monthly summaries for any month that has notes
        int monthlyCreated = 0;
        for (int month = 1; month <= 12; month++) {
            LocalDate monthStart = LocalDate.of(year, month, 1);
            LocalDate monthEnd = monthStart.with(TemporalAdjusters.lastDayOfMonth());

            boolean hasNotes = dailyUserNoteRepository.findByNoteDateBetween(monthStart, monthEnd).stream().findAny().isPresent();
            if (hasNotes) {
                if (generateMonthlySummary(year, month).isPresent()) {
                    monthlyCreated++;
                }
            }
        }

        // 3. Generate yearly summary
        boolean yearlyCreated = false;
        if (!notes.isEmpty()) {
            yearlyCreated = generateYearlySummary(year).isPresent();
        }

        Map<String, Object> result = new HashMap<>();
        result.put("year", year);
        result.put("dailySummariesCreated", dailyCreated);
        result.put("monthlySummariesCreated", monthlyCreated);
        result.put("yearlySummaryCreated", yearlyCreated);
        return result;
    }

    // =========================================================================
    // 7. PROACTIVE JOURNALING PROMPT
    // =========================================================================

    public String generateProactivePrompt() {
        List<DailyNoteSummary> recentSummaries = dailyNoteSummaryRepository.findAll()
                .stream().sorted((s1, s2) -> s2.getSummaryDate().compareTo(s1.getSummaryDate()))
                .limit(3).toList();

        if (recentSummaries.isEmpty()) {
            return "What's on your mind today?";
        }

        String context = recentSummaries.stream()
                .map(DailyNoteSummary::getFullSummaryText)
                .collect(Collectors.joining("\n"));

        String prompt = "You are a thoughtful journaling assistant. Based on the following recent diary entries, ask ONE open-ended, engaging question to help the user write today's entry.\n\nContext:\n" + context;

        return chatClient.prompt(prompt).call().content();
    }
}
