package com.example.diary.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;
import com.example.diary.dto.NoteDateOverview;
import com.example.diary.entity.DailyUserNote;

public interface DailyUserNoteRepository extends JpaRepository<DailyUserNote, Long> {
    List<DailyUserNote> findByNoteDate(LocalDate noteDate);
    List<DailyUserNote> findByNoteDateOrderByCreatedAtAsc(LocalDate noteDate);
    List<DailyUserNote> findByNoteDateAndCategory(LocalDate noteDate, String category);
    List<DailyUserNote> findByNoteDateIn(List<LocalDate> dates);
    List<DailyUserNote> findByNoteDateBetween(LocalDate start, LocalDate end);
    List<DailyUserNote> findTop10ByContentContainingIgnoreCaseOrCategoryContainingIgnoreCaseOrderByNoteDateDesc(
            String contentKeyword,
            String categoryKeyword);

    @Query("SELECT new com.example.diary.dto.NoteDateOverview(n.noteDate, COUNT(n)) FROM DailyUserNote n GROUP BY n.noteDate ORDER BY n.noteDate DESC")
    List<NoteDateOverview> findNoteDateOverviews();
}
