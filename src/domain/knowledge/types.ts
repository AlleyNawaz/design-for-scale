export type NoteSourceKind =
  | 'lesson'
  | 'topic'
  | 'question'
  | 'project'
  | 'case'
  | 'concept'
  | 'goal'
  | 'free';

export type CardFormat =
  | 'definition'
  | 'concept'
  | 'compare'
  | 'scenario'
  | 'code'
  | 'decision';

export type RecallRating = 'again' | 'difficult' | 'good' | 'easy';

export type ConnectionType =
  | 'related_to'
  | 'depends_on'
  | 'example_of'
  | 'alternative_to'
  | 'contrasts_with'
  | 'further_reading';

export type ReferenceKind =
  | 'docs'
  | 'article'
  | 'paper'
  | 'rfc'
  | 'standard'
  | 'tutorial'
  | 'book'
  | 'repository';

export type CollectionItemKind = 'note' | 'lesson' | 'card' | 'code' | 'reference' | 'project' | 'case';

export interface KnowledgeNote {
  id: string;
  title: string;
  content: string;
  topic: string;
  sourceKind: NoteSourceKind;
  sourceId: string;
  tags: string[];
  collectionIds: string[];
  pinned: boolean;
  archived: boolean;
  visibility: 'private';
  createdAt: string;
  updatedAt: string;
}

export interface BookmarkMeta {
  lessonId: string;
  note: string;
  collectionId: string | null;
  savedAt: string;
}

export interface KnowledgeCollection {
  id: string;
  title: string;
  description: string;
  archived: boolean;
  itemIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CollectionItem {
  id: string;
  kind: CollectionItemKind;
  refId: string;
}

export interface RevisionCard {
  id: string;
  format: CardFormat;
  prompt: string;
  answer: string;
  explanation: string;
  topic: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  sourceKind: NoteSourceKind;
  sourceId: string;
  collectionIds: string[];
  archived: boolean;
  visibility: 'private';
  createdAt: string;
  updatedAt: string;
}

export interface CardSchedule {
  cardId: string;
  ease: number;
  intervalDays: number;
  repetitions: number;
  dueAt: string;
  lastReviewedAt: string | null;
  lastRating: RecallRating | null;
}

export interface ReviewEvent {
  id: string;
  cardId: string;
  rating: RecallRating;
  reviewedAt: string;
  nextDueAt: string;
  sessionId: string;
}

export interface RevisionSession {
  id: string;
  source: 'due' | 'collection' | 'topic' | 'mistakes' | 'bookmarks' | 'notes';
  startedAt: string;
  endedAt: string | null;
  itemIds: string[];
  completedIds: string[];
}

export interface SavedCodeExample {
  id: string;
  title: string;
  language: string;
  code: string;
  explanation: string;
  topic: string;
  sourceKind: NoteSourceKind;
  sourceId: string;
  personalNotes: string;
  collectionIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface LearningReference {
  id: string;
  title: string;
  url: string;
  description: string;
  topic: string;
  sourceType: ReferenceKind;
  personalNotes: string;
  official: false;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeConnection {
  id: string;
  fromKind: CollectionItemKind | 'lesson';
  fromId: string;
  toKind: CollectionItemKind | 'lesson';
  toId: string;
  relation: ConnectionType;
  createdAt: string;
}

export interface KnowledgeWorkspace {
  version: 1;
  notes: KnowledgeNote[];
  bookmarkMeta: BookmarkMeta[];
  collections: KnowledgeCollection[];
  collectionItems: CollectionItem[];
  cards: RevisionCard[];
  schedules: CardSchedule[];
  reviewEvents: ReviewEvent[];
  sessions: RevisionSession[];
  codeExamples: SavedCodeExample[];
  references: LearningReference[];
  connections: KnowledgeConnection[];
}

export const KNOWLEDGE_STORAGE_KEY = 'dfs-knowledge-v1';

export const KNOWLEDGE_BACKEND_STATUS = {
  liveAuth: false,
  liveDatabase: false,
  crossDevice: false,
  reason: 'This workspace is stored in this browser. Accounts and cross-device sync are not configured.',
} as const;
