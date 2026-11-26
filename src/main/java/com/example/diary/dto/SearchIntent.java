package com.example.diary.dto;

import java.time.LocalDate;

public record SearchIntent(
        RouteType route,
        LocalDate startDate,
        LocalDate endDate,
        Integer targetYear,
        String category,
        String searchTerms,
        String reflectionTheme
) {
    public enum RouteType {
        EXACT_TIMEFRAME,          // Specific day or short date range (< 7 days) without analytical depth
        SEMANTIC_POINT_FACT,      // Specific event, entity, or keyword query
        BEHAVIORAL_PATTERN,       // Habit or continuous improvement queries ("how can I improve based on patterns")
        LONGITUDINAL_REFLECTION   // Wide temporal queries ("shortcomings in 2025", "was I desperate in 2024")
    }
}

