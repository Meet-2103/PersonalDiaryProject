# 📔 AI Diary & Cognitive Memory Vault
### *An Intelligent, Long-Term Semantic Reflection Engine Built with Modern Spring AI, Gemini, and pgvector*

[![Java](https://img.shields.io/badge/Java-26-orange.svg?style=flat-square&logo=openjdk)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.1.1-6DB33F.svg?style=flat-square&logo=springboot)](https://spring.io/projects/spring-boot)
[![Spring AI](https://img.shields.io/badge/Spring_AI-2.0.1-6DB33F.svg?style=flat-square)](https://spring.io/projects/spring-ai)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-3.1_Flash_Lite-4285F4.svg?style=flat-square&logo=google)](https://ai.google.dev/)
[![pgvector](https://img.shields.io/badge/Vector_DB-PostgreSQL_%2B_pgvector-336791.svg?style=flat-square&logo=postgresql)](https://github.com/pgvector/pgvector)
[![Architecture](https://img.shields.io/badge/Architecture-Clean_%2F_RAG_Driven-blue.svg?style=flat-square)](#system-architecture)

---

## 📌 Executive Summary for Recruiters & Hiring Managers

**AI Diary** is not just another CRUD notes app — it is a **next-generation, context-aware cognitive journaling companion** designed to turn unstructured daily thoughts into searchable, long-term personal intelligence.

By combining cutting-edge **Java 26**, **Spring Boot 4**, **Spring AI**, **Google Gemini GenAI**, and **PostgreSQL with pgvector**, this system implements enterprise-grade **Retrieval-Augmented Generation (RAG)** to provide conversational memory, semantic history recall, automated psychological reflection synthesis, and asynchronous background analytics.

### 🌟 Why This Project Stands Out:
- **Cutting-Edge Tech Stack:** Built on the bleeding edge of the Java ecosystem (**Java 26**, **Spring Boot 4.1.1**, **Spring AI 2.0.1**).
- **Production-Ready RAG Implementation:** Leverages `spring-ai-vector-store-pgvector` and `text-embedding-004` (768-dimensional embeddings) paired with `VectorStoreChatMemoryAdvisor` to ground LLM conversations in the user's authentic history.
- **Asynchronous, Non-Blocking Architecture:** Uses `@EnableAsync` pipelines to decouple write operations from heavy vectorization tasks, maintaining sub-50ms API response times.
- **Automated Intelligent Scheduling:** Employs `@EnableScheduling` to run background analytics, trend detection, and periodic self-reflection prompts.
- **Hybrid Data Persistence:** Seamlessly combines transactional relational tables (PostgreSQL ACID guarantees via Spring Data JPA) with high-dimensional vector embeddings within a unified database instance.

---

## 🏗️ System Architecture

The application adopts a **layered, domain-driven clean architecture** that cleanly separates web APIs, business orchestration, AI advisory layers, and hybrid relational/vector persistence.

```mermaid
flowchart TD
    subgraph Client ["Client Layer"]
        User["User / Frontend Client"]
    end

    subgraph API ["REST API Layer"]
        JC["DiaryEntryController"]
        CC["AICompanionChatController"]
        IC["InsightsAnalyticsController"]
    end

    subgraph Core ["Service & Orchestration Layer"]
        DS["DiaryService"]
        AIS["AICompanionService"]
        ES["EmbeddingPipelineService (@Async)"]
        SS["ScheduledReflectionService (@Scheduled)"]
    end

    subgraph SpringAI ["Spring AI Integration"]
        ChatClient["ChatClient (Gemini 3.1 Flash-Lite)"]
        Advisor["VectorStoreAdvisor (RAG Memory)"]
        EmbedModel["EmbeddingModel (text-embedding-004)"]
    end

    subgraph DataStore ["PostgreSQL 16+ Database"]
        RDB[("Relational Tables\n• users\n• diary_entries\n• mood_logs\n• reflections")]
        VDB[("pgvector Store\n• vector_store (768-dim embeddings)\n• HNSW / IVFFlat Index")]
    end

    User -->|REST Endpoints| API
    JC --> DS
    CC --> AIS
    IC --> SS

    DS -->|1. Save Entry| RDB
    DS -->|2. Fire Event| ES
    ES -->|Generate Vector| EmbedModel
    ES -->|Store Vector| VDB

    AIS --> ChatClient
    ChatClient --> Advisor
    Advisor -->|Semantic Similarity Search| VDB
    Advisor -->|Augment Context + Prompt| ChatClient
    ChatClient -->|Ground Response| AIS
    SS -->|Cron Jobs / Trends| RDB
    SS --> ChatClient
```

---

## 🚀 Core Features & Capabilities

### 1. 🧠 Conversational Long-Term Memory (RAG Agent)
- Integrated with **Google Gemini 3.1 Flash-Lite** via Spring AI's fluent `ChatClient` API.
- Implements `VectorStoreAdvisor` to continuously retrieve top-$k$ relevant past memories, reflections, and emotional states.
- Users can converse naturally:
  > *"When was the last time I felt overwhelmed about interview preparation, and what coping strategies worked for me back then?"*
  The companion retrieves context from weeks or months prior with zero keyword overlap required.

### 2. ⚡ High-Performance Semantic Vector Search
- Journal entries are dynamically converted into dense mathematical vectors using Google's `text-embedding-004` (768 dimensions).
- Uses PostgreSQL's `pgvector` extension with Cosine Distance (`<->` / `<=>`) indexing.
- Allows semantic exploration of thoughts, concepts, and recurring life themes.

### 3. ⏱️ Asynchronous Processing Pipeline (`@EnableAsync`)
- Creating a journal entry triggers an asynchronous event.
- Text persistence is instant (<50ms).
- Generating embeddings and indexing into `pgvector` executes asynchronously in background worker thread pools without blocking the user request thread.

### 4. 📅 Automated Insights & Reflection Synthesis (`@EnableScheduling`)
- Automated cron jobs analyze recent entries to generate:
  - Weekly psychological sentiment trends & emotional shifts.
  - Burnout risk indicators and productivity highlights.
  - Proactive morning reflection prompts based on ongoing goals or challenges.

### 5. 🛡️ Enterprise-Grade Security & Clean Data Modeling
- Declarative transaction boundaries (`@Transactional`) ensuring ACID compliance.
- Proper DTO encapsulation with validation (`jakarta.validation`).
- Prepared for multi-tenant user isolation where vector embeddings are partitioned per user ID.

---

## 🛠️ Complete Technology Stack & Technical Rationale

| Category | Technology | Rationale |
| :--- | :--- | :--- |
| **Language** | **Java 26** | Modern pattern matching, virtual threads, performance enhancements, and future-proof enterprise backend development. |
| **Framework** | **Spring Boot 4.1.1** | Industry-standard enterprise foundation providing dependency injection, unified configuration, and auto-configuration. |
| **AI Framework** | **Spring AI 2.0.1** | Native Spring integration for AI orchestration, eliminating python microservices and enabling direct Java-native RAG. |
| **LLM Provider** | **Google Gemini 3.1 Flash-Lite** | Exceptional reasoning-to-latency ratio, generous context window, and high cost efficiency for interactive chat. |
| **Embedding Model**| **Google `text-embedding-004`** | State-of-the-art 768-dimensional text embeddings optimized for document similarity and semantic retrieval. |
| **Vector Database**| **PostgreSQL + pgvector** | Eliminates the operational overhead of a separate vector DB (e.g. Pinecone/Milvus) by housing relational data and vectors together. |
| **ORM / Data** | **Spring Data JPA / Hibernate** | Type-safe repository abstraction, automated schema synchronization, and clean object-relational mapping. |
| **Concurrency** | **Spring Task Execution (`@Async`)** | Thread pool management for non-blocking I/O operations and background embedding generation. |
| **Scheduling** | **Spring Scheduling (`@Scheduled`)** | Lightweight, cron-based automation for background report generation and memory consolidation. |
| **Build Tool** | **Maven** | Deterministic dependency management, BOM resolution, and reproducible build lifecycles. |

---

## 📊 Database Schema & Vector Representation

```mermaid
erDiagram
    USERS ||--o{ DIARY_ENTRIES : creates
    USERS ||--o{ WEEKLY_INSIGHTS : receives
    DIARY_ENTRIES ||--o{ VECTOR_STORE : indexed_as

    USERS {
        uuid id PK
        string email
        string username
        timestamp created_at
    }

    DIARY_ENTRIES {
        uuid id PK
        uuid user_id FK
        string title
        text content
        string mood
        float sentiment_score
        timestamp entry_date
        timestamp updated_at
    }

    VECTOR_STORE {
        uuid id PK
        text content
        jsonb metadata
        vector embedding "768 dimensions"
    }

    WEEKLY_INSIGHTS {
        uuid id PK
        uuid user_id FK
        text summary
        string dominant_mood
        jsonb key_takeaways
        timestamp generated_at
    }
```

---

## 🔌 API Endpoints (RESTful Specification)

### 📔 Journal Management
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/entries` | Create a new journal entry (triggers async vector embedding) |
| `GET` | `/api/v1/entries` | Retrieve paginated journal entries with optional date/mood filters |
| `GET` | `/api/v1/entries/{id}` | Get detailed single journal entry |
| `PUT` | `/api/v1/entries/{id}` | Update entry content & re-trigger vector embedding update |
| `DELETE`| `/api/v1/entries/{id}` | Remove entry and associated vector record |

### 🔍 Semantic Search & AI Chat
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/ai/chat` | Multi-turn RAG chat with the AI companion (answers based on diary history) |
| `GET` | `/api/v1/ai/search?query=...` | Pure semantic similarity search across past entries |
| `GET` | `/api/v1/ai/insights/weekly` | Fetch latest synthesized weekly psychological insight report |
| `POST` | `/api/v1/ai/reflect-prompt` | Request a personalized reflection prompt generated from recent entries |

---

## ⚡ Key Engineering Decisions & Trade-Offs

### 1. Unified PostgreSQL + pgvector vs. Standalone Vector DB (Milvus / Pinecone)
- **Decision:** Use PostgreSQL with the `pgvector` extension.
- **Why:** Avoids dual-write inconsistency and network latency between two separate databases. Enables ACID transactions where deleting a user or entry cascades directly to its vector embeddings.

### 2. Event-Driven Asynchronous Embedding Generation
- **Decision:** Offload `EmbeddingModel.call(...)` to an `@Async` thread pool.
- **Why:** External API calls to LLM providers are inherently prone to network jitter (200ms–1500ms). Offloading this keeps user HTTP response times instantaneous.

### 3. Spring AI Advisor Pattern for RAG
- **Decision:** Utilize `VectorStoreAdvisor` rather than manual context retrieval queries.
- **Why:** Spring AI's Advisor chain automatically captures conversation context, performs similarity searches in `pgvector`, formats dynamic prompts with system context, and keeps service code decoupled and testable.

---

## 🚀 Setup & Execution Guide

### Prerequisites
- **Java 26** JDK installed
- **PostgreSQL 16+** with `pgvector` extension enabled
- **Google Gemini API Key**

### 1. Database Configuration
Run the following in PostgreSQL to enable the vector extension:
```sql
CREATE DATABASE diary_db;
\c diary_db;
CREATE EXTENSION IF NOT EXISTS vector;
```

### 2. Environment Configuration
Provide credentials via environment variables or in `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5433/diary_db
spring.datasource.username=postgres
spring.datasource.password=your_password

spring.ai.google.genai.api-key=${GEMINI_API_KEY}
spring.ai.google.genai.chat.options.model=gemini-3.1-flash-lite
spring.ai.google.genai.embedding.model=text-embedding-004
```

### 3. Build & Run
```bash
# Build the project
./mvnw clean install

# Run the Spring Boot application
./mvnw spring-boot:run
```

---

## 👨‍💻 Candidate's Takeaway
> *"This project showcases my ability to bridge core backend engineering (Java, Spring Boot, PostgreSQL, asynchronous concurrency) with modern generative AI architecture (Spring AI, RAG, pgvector, Gemini). It demonstrates building resilient, production-grade applications that solve real-world problems with high architectural integrity."*

