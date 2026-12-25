# 06. Database Schema and Data Dictionary

Project: Design for Scale
Phase: 02 (Architecture Specification)

This relational PostgreSQL schema extends `docs/DATABASE_SCHEMA.md` to cover all 13 product modules: Curriculum, 10,000+ Question Bank, Companies, Case Studies, Labs, Glossary, Assessments, and User Activity. Today the app runs local-first (`localStorage` + Zod); this schema is the exact target when enabling multi-user cloud persistence.

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
  USERS ||--o{ USER_LESSON_PROGRESS : tracks
  USERS ||--o{ USER_QBANK_ATTEMPTS : attempts
  USERS ||--o{ USER_BOOKMARKS : saves
  USERS ||--o{ USER_NOTES : writes
  USERS ||--o{ ARCHITECTURE_PROJECTS : owns
  DOMAINS ||--o{ COURSES : groups
  COURSES ||--o{ MODULES : contains
  MODULES ||--o{ LESSONS : contains
  LESSONS ||--o{ LESSON_VERSIONS : versions
  QBANK_SUBJECTS ||--o{ QBANK_QUESTIONS : classifies
  QBANK_QUESTIONS ||--o{ QBANK_FOLLOW_UPS : extends
  QBANK_QUESTIONS }o--o{ COMPANIES : targets
  QBANK_QUESTIONS ||--o{ QBANK_SOURCES : cites
  QBANK_QUESTIONS ||--o{ USER_QBANK_ATTEMPTS : receives
  CASE_STUDIES ||--o{ USER_CASE_PROGRESS : tracks
  GLOSSARY_TERMS }o--o{ LESSONS : links
```

*Explanation:* Educational entities (right/middle) are public read-heavy records keyed by stable slugs and UUIDs. User activity entities (top/left) cascade safely on user deletion and remain strictly isolated by `user_id`.

---

## 2. Core Table Definitions & Dictionary

### Educational Content Tables
- **`domains`**: `id (UUID PK)`, `slug (UNIQUE)`, `title`, `summary`, `sort_order`.
- **`courses`**: `id (UUID PK)`, `domain_id (FK -> domains)`, `slug (UNIQUE)`, `title`, `summary`, `difficulty`, `estimated_hours`, `status`.
- **`modules`**: `id (UUID PK)`, `course_id (FK -> courses)`, `slug (UNIQUE)`, `title`, `objectives_json (JSONB)`, `sort_order`.
- **`lessons`**: `id (UUID PK)`, `module_id (FK -> modules)`, `slug (UNIQUE)`, `title`, `summary`, `difficulty`, `estimated_minutes`, `status`, `published_version`, `updated_at`.
- **`lesson_versions`**: `id (UUID PK)`, `lesson_id (FK -> lessons)`, `version (INT)`, `body_json (JSONB)` (typed content blocks), `author_id (FK -> users)`, `reviewer_id (FK -> users)`, `UNIQUE(lesson_id, version)`.
- **`lesson_prerequisites`**: `(lesson_id FK, prerequisite_id FK) PK`, `CHECK (lesson_id <> prerequisite_id)`.
- **`learning_paths`** & **`learning_path_items`**: ordered sequence linking paths to courses/lessons/labs.
- **`glossary_terms`**: `id (UUID PK)`, `slug (UNIQUE)`, `term`, `simple_definition`, `detailed_explanation`, `example`, `common_confusion`, `related_lesson_slugs (TEXT[])`.
- **`case_studies`**: `id (UUID PK)`, `catalog_number (INT UNIQUE)`, `slug (UNIQUE)`, `title`, `domain`, `difficulty`, `preset_id`, `depth_status (catalog_only | deep_guide)`, `body_json (JSONB)`.
- **`labs`**: `id (TEXT PK)`, `domain`, `title`, `summary`, `difficulty`, `paired_lesson_slug`, `config_json (JSONB)`.
- **`assessments`** & **`assessment_questions`**: supports `mcq`, `multi_select`, `short_answer`, `sql`, `scenario` with explanation required.

### Question Bank Tables (Designed for 10,000+ Records)
- **`qbank_subjects`**: `id (TEXT PK)`, `label`, `target_count (INT)`, `description`, `sort_order`.
- **`qbank_questions`**:
  - `id (TEXT PK)` (stable e.g. `os-0001`), `slug (TEXT UNIQUE)`
  - `subject_id (TEXT FK -> qbank_subjects)`, `topic`, `subtopic`
  - `title`, `prompt`, `difficulty` (`CHECK IN ('beginner','intermediate','advanced','expert')`)
  - `question_type`, `language (NULLABLE)`, `target_role`, `experience_level`
  - `provenance`, `status` (`draft | in_review | needs_revision | approved | published | archived`)
  - `quality_score (SMALLINT CHECK 0..100)`, `version (INT DEFAULT 1)`
  - `answer_json (JSONB)` (direct, simple, technical, stepByStep, realWorldExample, codeExample, comparison, prosCons, commonMistakes, edgeCases, interviewReadyAnswer)
  - `diagram_mermaid (TEXT NULLABLE)`, `search_tsv (TSVECTOR GENERATED)`
  - `created_at`, `updated_at`
- **`qbank_follow_ups`**: `id (UUID PK)`, `question_id (FK -> qbank_questions)`, `sort_order`, `question`, `answer`.
- **`companies`**: `id (TEXT PK)`, `name`, `tier`, `focus_areas (TEXT[])`, `style_note`, `provenance_notice`.
- **`qbank_question_companies`**: `(question_id FK, company_id FK) PK`.
- **`qbank_sources`**: `id (UUID PK)`, `question_id (FK -> qbank_questions)`, `title`, `url`, `accessed_at`.

### User Activity Tables (Private per `user_id`)
- **`users`**: `id (UUID PK)`, `email (UNIQUE)`, `password_hash` (Argon2id), `display_name`, `role`, `daily_goal_min`, `created_at`.
- **`user_lesson_progress`**: `(user_id, lesson_id) PK`, `status`, `best_quiz_score`, `attempts`, `last_viewed_at`, `completed_at`.
- **`user_qbank_attempts`**: `(user_id, question_id) PK`, `status ('mastered' | 'needs_review')`, `attempts`, `confidence (1..5)`, `last_attempt_at`.
- **`user_bookmarks`**: `(user_id, entity_type, entity_id) PK`, `created_at`.
- **`user_notes`**: `id (UUID PK)`, `user_id (FK)`, `entity_type`, `entity_id`, `content`, `updated_at`, `UNIQUE(user_id, entity_type, entity_id)`.
- **`user_case_progress`**, **`user_lab_progress`**, **`user_assessment_attempts`**, **`learning_goals`**, **`architecture_projects`** (`blueprint_json JSONB`), **`audit_logs`**.

---

## 3. Sample Record (`qbank_questions`)

```json
{
  "id": "os-0001",
  "slug": "process-vs-thread-memory-isolation",
  "subject_id": "operating-systems",
  "topic": "Processes and Threads",
  "difficulty": "beginner",
  "question_type": "comparison",
  "provenance": "commonly_reported",
  "status": "published",
  "quality_score": 96
}
```

## 4. Key Indexes & Pagination

- `CREATE INDEX idx_qbank_browse ON qbank_questions(status, subject_id, difficulty, id);` (supports keyset pagination `WHERE id > $cursor LIMIT 25`)
- `CREATE INDEX idx_qbank_fts ON qbank_questions USING GIN (search_tsv);`
- `CREATE INDEX idx_qbank_title_trgm ON qbank_questions USING GIN (title gin_trgm_ops);` (typo tolerance)
- `CREATE INDEX idx_qbank_companies_rev ON qbank_question_companies(company_id, question_id);`
- `CREATE INDEX idx_user_notes_lookup ON user_notes(user_id, updated_at DESC);`

## 5. Migration & Deletion Rules

- Educational records use soft archival (`status = 'archived'`) rather than hard `DELETE` so learner progress references stay intact.
- User deletion cascades cleanly through all `user_*` tables and `architecture_projects` for privacy compliance.
- Schema evolves via forward-only numbered SQL migrations (`0001_init.sql`, `0002_qbank.sql`, etc.).
