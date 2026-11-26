package com.example.diary.dto;

import java.time.LocalDate;

public record ContextSourceCitation(
        Long noteId,
        LocalDate date,
        String sourceCategory,
        SourceType sourceType,
        String excerpt
) {
    public enum SourceType {
        RAW_NOTE_CHUNK,
        DAILY_NOTE,
        MONTHLY_SUMMARY,
        YEARLY_SUMMARY
    }
}

