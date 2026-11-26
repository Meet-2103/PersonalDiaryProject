package com.example.diary.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.converter.BeanOutputConverter;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;

import com.example.diary.dto.DiaryQueryResponse;
import com.example.diary.dto.SearchIntent;
import com.example.diary.entity.DailyUserNote;
import com.example.diary.repository.AggregatedNoteSummaryRepository;
import com.example.diary.repository.DailyNoteSummaryRepository;
import com.example.diary.repository.DailyUserNoteRepository;

class DiarySearchServiceTest {

    @Test
    void beanOutputConverterGeneratesValidSchemaWithoutPromptTemplate() {
        BeanOutputConverter<SearchIntent> converter = new BeanOutputConverter<>(SearchIntent.class);
        String format = converter.getFormat();
        assertNotNull(format);
        assertTrue(format.contains("route"));
    }

    @Test
    void askDiaryFallsBackToDbWhenVectorStoreFails() {
        DailyUserNoteRepository noteRepo = mock(DailyUserNoteRepository.class);
        DailyNoteSummaryRepository dailySummaryRepo = mock(DailyNoteSummaryRepository.class);
        AggregatedNoteSummaryRepository aggSummaryRepo = mock(AggregatedNoteSummaryRepository.class);
        ChatClient.Builder chatClientBuilder = mock(ChatClient.Builder.class);
        ChatClient chatClient = mock(ChatClient.class);
        ChatClient.ChatClientRequestSpec requestSpec = mock(ChatClient.ChatClientRequestSpec.class);
        ChatClient.CallResponseSpec callSpec = mock(ChatClient.CallResponseSpec.class);
        VectorStore vectorStore = mock(VectorStore.class);

        when(chatClientBuilder.build()).thenReturn(chatClient);
        when(chatClient.prompt(anyString())).thenReturn(requestSpec);
        when(requestSpec.call()).thenReturn(callSpec);
        when(callSpec.content())
                .thenReturn("{\"route\":\"SEMANTIC_POINT_FACT\",\"searchTerms\":\"gym\"}")
                .thenReturn("You went to the gym on 2026-11-25.");

        when(vectorStore.similaritySearch(any(SearchRequest.class)))
                .thenThrow(new RuntimeException("pgvector unavailable"));

        DailyUserNote note = new DailyUserNote();
        note.setId(1L);
        note.setNoteDate(LocalDate.of(2026, 11, 25));
        note.setCategory("General");
        note.setContent("Went to the gym for an hour.");
        when(noteRepo.findTop10ByContentContainingIgnoreCaseOrCategoryContainingIgnoreCaseOrderByNoteDateDesc("gym", "gym"))
                .thenReturn(List.of(note));

        DiarySearchService service = new DiarySearchService(
                noteRepo, dailySummaryRepo, aggSummaryRepo, chatClientBuilder, vectorStore);

        DiaryQueryResponse response = service.askDiary("Gym workout notes");
        assertEquals(DiaryQueryResponse.QueryRoute.SEMANTIC_POINT_FACT, response.appliedRoute());
        assertEquals(1, response.sources().size());
        assertEquals(1L, response.sources().getFirst().noteId());
    }
}
