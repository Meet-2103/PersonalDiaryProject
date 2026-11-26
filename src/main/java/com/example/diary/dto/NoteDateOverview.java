package com.example.diary.dto;

import java.time.LocalDate;

public record NoteDateOverview(
    LocalDate date,
    long count
) {}
