# 💼 AI Diary & Cognitive Vault: Recruiter & Engineering Lead Briefing

This technical brief summarizes the architecture, engineering principles, and generative AI capabilities implemented in this project for recruiters, engineering managers, and technical interviewers.

---

## 🎯 Candidate Profile & Project Intent

| Metric | Detail |
| :--- | :--- |
| **Role Target** | Senior / Lead Backend Engineer, AI/ML Backend Engineer, Java Full-Stack Specialist |
| **Core Strengths Highlighted** | Modern Java & Spring ecosystem, RAG systems design, Asynchronous event architecture, Hybrid relational + vector data persistence |
| **Key Frameworks** | Java 26, Spring Boot 4.1.1, Spring AI 2.0.1, Google Gemini 3.1 Flash-Lite, pgvector |

---

## 💡 What Problem Does This Project Solve?

Traditional journaling and note-taking apps suffer from the **"data graveyard"** problem: users write hundreds of entries, but finding insights or recalling how they dealt with past challenges requires painful manual search or is forgotten entirely.

**AI Diary** transforms passive journaling into an active **Cognitive Memory Vault**:
1. **Long-Term Contextual Awareness:** An integrated conversational agent (powered by Google Gemini) acts as an empathetic personal biographer that remembers entries across months and years.
2. **Semantic Similarity, Not Keywords:** Using dense mathematical vector embeddings (`text-embedding-004`), users can find entries based on nuanced feelings and conceptual themes rather than exact keyword matches.
3. **Automated Reflection Synthesis:** Background cron services process entries periodically to generate mental wellness trends, burnout warnings, and personalized morning reflection prompts.

---

## 🏛️ Key Architectural Pillars

### 1. Spring AI + Google Gemini (Enterprise Generative AI)
- Uses **Spring AI 2.0.1**, which introduces the fluent `ChatClient` API and unified abstraction across LLMs.
- Implements the **Advisor Pattern** (`VectorStoreChatMemoryAdvisor` / `QuestionAnswerAdvisor`) to intercept user queries, query vector storage for similar diary excerpts, and inject relevant context into the LLM prompt transparently before generation.
- Model choice: **`gemini-3.1-flash-lite`** for high reasoning throughput at low token latency.

### 2. High-Dimensional Vector Search with PostgreSQL + pgvector
- Eliminates the operational complexity of hosting and synchronizing a separate vector DB (e.g., Pinecone, Weaviate).
- Relational entities (users, tags, metadata) and vector embeddings live inside PostgreSQL.
- Fast approximate nearest neighbor search using vector indexing (HNSW/IVFFlat with cosine distance).

### 3. Non-Blocking Asynchronous Processing (`@EnableAsync`)
- API endpoints for creating and updating journal entries return in **< 50ms**.
- Vector embedding generation requires an outbound HTTP round-trip to Google GenAI. This is detached onto an asynchronous worker thread pool via Spring's `@Async` abstraction.

### 4. Background Scheduling Engine (`@EnableScheduling`)
- Automated background jobs run on cron expressions to:
  - Consolidate weekly psychological themes and dominant moods.
  - Calculate sentiment trajectory across the week/month.
  - Pre-generate personalized morning priming questions for user reflection.

---

## 📂 Source Code Structure & Organization

```
diary/
├── src/
│   ├── main/
│   │   ├── java/com/example/diary/
│   │   │   ├── DiaryApplication.java              # @SpringBootApplication, @EnableScheduling, @EnableAsync
│   │   │   ├── config/
│   │   │   │   ├── AIConfiguration.java           # ChatClient, VectorStore, Advisor beans setup
│   │   │   │   └── AsyncConfig.java               # ThreadPoolTaskExecutor configuration
│   │   │   ├── controller/
│   │   │   │   ├── DiaryEntryController.java      # CRUD endpoints for journals
│   │   │   │   ├── AICompanionController.java     # RAG conversational chat endpoint
│   │   │   │   └── InsightsController.java        # Analytics and periodic report endpoints
│   │   │   ├── model/
│   │   │   │   ├── entity/DiaryEntry.java         # JPA entity for journal table
│   │   │   │   ├── dto/EntryRequestDto.java       # Request payload validation
│   │   │   │   └── dto/ChatResponseDto.java       # Structured AI response wrapper
│   │   │   ├── repository/
│   │   │   │   └── DiaryEntryRepository.java      # Spring Data JPA repository
│   │   │   └── service/
│   │   │       ├── DiaryService.java              # Core business logic for journal entries
│   │   │       ├── EmbeddingService.java          # @Async vector generation pipeline
│   │   │       ├── AICompanionService.java        # RAG prompt orchestration
│   │   │       └── ReflectionScheduleService.java # @Scheduled cron analysis
│   │   └── resources/
│   │       └── application.properties             # DB, pgvector, and Gemini configurations
│   └── test/                                      # Unit and integration test suites
├── pom.xml                                        # Maven BOM and dependencies
├── README.md                                      # Public GitHub repository documentation
└── docs/
    └── RECRUITER_OVERVIEW.md                      # This technical evaluation guide
```

---

## 💬 Suggested Discussion Questions for Technical Interviews

If you are interviewing the candidate, here are valuable topics to explore based on this codebase:

1. **RAG & Vector Search Optimization:**
   - *How do you prevent the context window from being flooded when the user has hundreds of diary entries?* (Discussion on chunking, top-k tuning, similarity thresholds, and filtering by metadata/date).
2. **ACID vs. Eventual Consistency:**
   - *Since embedding creation is asynchronous, how do you handle cases where a user searches for an entry immediately after creating it?* (Discussion on read-after-write strategies or pending index statuses).
3. **Privacy & Multi-Tenancy:**
   - *How do you ensure user A's semantic vector queries never leak entries belonging to user B?* (Discussion on pgvector metadata filtering by `user_id` and row-level security).
4. **Resilience & Fault Tolerance:**
   - *What happens if Google GenAI's API experiences downtime or rate limits during the embedding generation?* (Discussion on Spring Retry, dead-letter queues, and resilient background retries).

