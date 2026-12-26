-- Step 36: Personal knowledge workspace schema (PostgreSQL / Supabase compatible)
-- This migration is unapplied until a live database and auth provider are provisioned.
-- Do not treat this file as evidence that cross-device workspace sync is running.

CREATE TABLE IF NOT EXISTS public.knowledge_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 120),
  content TEXT NOT NULL CHECK (char_length(content) BETWEEN 2 AND 4000),
  topic TEXT NOT NULL DEFAULT '',
  source_kind TEXT NOT NULL CHECK (source_kind IN ('lesson', 'topic', 'question', 'project', 'case', 'concept', 'goal', 'free')),
  source_id TEXT NOT NULL DEFAULT '',
  tags TEXT[] NOT NULL DEFAULT '{}',
  pinned BOOLEAN NOT NULL DEFAULT FALSE,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility = 'private'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.knowledge_bookmark_meta (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL CHECK (char_length(lesson_id) BETWEEN 1 AND 80),
  note TEXT NOT NULL DEFAULT '',
  collection_id UUID,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS public.knowledge_collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 80),
  description TEXT NOT NULL DEFAULT '',
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.knowledge_collection_items (
  collection_id UUID NOT NULL REFERENCES public.knowledge_collections(id) ON DELETE CASCADE,
  item_kind TEXT NOT NULL CHECK (item_kind IN ('note', 'lesson', 'card', 'code', 'reference', 'project', 'case')),
  ref_id TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (collection_id, item_kind, ref_id)
);

CREATE TABLE IF NOT EXISTS public.knowledge_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  format TEXT NOT NULL CHECK (format IN ('definition', 'concept', 'compare', 'scenario', 'code', 'decision')),
  prompt TEXT NOT NULL CHECK (char_length(prompt) BETWEEN 8 AND 400),
  answer TEXT NOT NULL CHECK (char_length(answer) BETWEEN 8 AND 1200),
  explanation TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  tags TEXT[] NOT NULL DEFAULT '{}',
  source_kind TEXT NOT NULL DEFAULT 'free',
  source_id TEXT NOT NULL DEFAULT '',
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility = 'private'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.knowledge_card_schedules (
  card_id UUID PRIMARY KEY REFERENCES public.knowledge_cards(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ease NUMERIC NOT NULL DEFAULT 2.5,
  interval_days INTEGER NOT NULL DEFAULT 0,
  repetitions INTEGER NOT NULL DEFAULT 0,
  due_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_reviewed_at TIMESTAMPTZ,
  last_rating TEXT CHECK (last_rating IS NULL OR last_rating IN ('again', 'difficult', 'good', 'easy'))
);

CREATE TABLE IF NOT EXISTS public.knowledge_review_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES public.knowledge_cards(id) ON DELETE CASCADE,
  session_id UUID,
  rating TEXT NOT NULL CHECK (rating IN ('again', 'difficult', 'good', 'easy')),
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  next_due_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS public.knowledge_revision_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('due', 'collection', 'topic', 'mistakes', 'bookmarks', 'notes')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  item_ids TEXT[] NOT NULL DEFAULT '{}',
  completed_ids TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS public.knowledge_code_examples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  language TEXT NOT NULL,
  code TEXT NOT NULL,
  explanation TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL DEFAULT '',
  source_kind TEXT NOT NULL DEFAULT 'free',
  source_id TEXT NOT NULL DEFAULT '',
  personal_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.knowledge_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL CHECK (url ~ '^https?://'),
  description TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL CHECK (source_type IN ('docs', 'article', 'paper', 'rfc', 'standard', 'tutorial', 'book', 'repository')),
  personal_notes TEXT NOT NULL DEFAULT '',
  official BOOLEAN NOT NULL DEFAULT FALSE CHECK (official = FALSE),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.knowledge_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  from_kind TEXT NOT NULL,
  from_id TEXT NOT NULL,
  to_kind TEXT NOT NULL,
  to_id TEXT NOT NULL,
  relation TEXT NOT NULL CHECK (relation IN ('related_to', 'depends_on', 'example_of', 'alternative_to', 'contrasts_with', 'further_reading')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_knowledge_connection_distinct CHECK (from_id <> to_id OR from_kind <> to_kind)
);

CREATE INDEX IF NOT EXISTS idx_knowledge_notes_user_updated ON public.knowledge_notes (user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_knowledge_cards_user ON public.knowledge_cards (user_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_schedules_user_due ON public.knowledge_card_schedules (user_id, due_at);
CREATE INDEX IF NOT EXISTS idx_knowledge_reviews_user ON public.knowledge_review_events (user_id, reviewed_at DESC);

ALTER TABLE public.knowledge_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_bookmark_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_collection_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_card_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_review_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_revision_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_code_examples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY knowledge_notes_owner ON public.knowledge_notes
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY knowledge_bookmark_meta_owner ON public.knowledge_bookmark_meta
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY knowledge_collections_owner ON public.knowledge_collections
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY knowledge_cards_owner ON public.knowledge_cards
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY knowledge_card_schedules_owner ON public.knowledge_card_schedules
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY knowledge_review_events_owner ON public.knowledge_review_events
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY knowledge_revision_sessions_owner ON public.knowledge_revision_sessions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY knowledge_code_examples_owner ON public.knowledge_code_examples
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY knowledge_references_owner ON public.knowledge_references
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY knowledge_connections_owner ON public.knowledge_connections
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY knowledge_collection_items_owner ON public.knowledge_collection_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.knowledge_collections collection
      WHERE collection.id = collection_id AND collection.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.knowledge_collections collection
      WHERE collection.id = collection_id AND collection.user_id = auth.uid()
    )
  );
