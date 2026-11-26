package com.example.diary.dto;

import java.util.List;

public record DiaryQueryResponse(
        String answer,
        QueryRoute appliedRoute,
        List<String> keyThemes,
        List<ContextSourceCitation> sources
) {
    public enum QueryRoute {
        EXACT_TIMEFRAME,
        SEMANTIC_POINT_FACT,
        BEHAVIORAL_PATTERN,
        LONGITUDINAL_REFLECTION
    }
}

