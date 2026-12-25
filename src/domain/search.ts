import { CASE_STUDIES } from '@/data/curriculum/case-studies';
import { INTERVIEW_QUESTIONS } from '@/data/curriculum/interviews';
import { ALL_LESSONS } from '@/data/curriculum/lessons';
import { LAB_CATALOG } from '@/data/curriculum/paths';
import { RESOURCE_LIBRARY } from '@/data/curriculum/resources';

export type SearchResultKind = 'lesson' | 'lab' | 'case-study' | 'interview' | 'resource';

export interface SearchResult {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  score: number;
  targetId: string;
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a === b) return true;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      edits += 1;
      if (edits > 1) return false;
      // Support adjacent transposition (e.g. "qurom" -> "quorum" / "redsi" -> "redis")
      if (i + 1 < a.length && j + 1 < b.length && a[i] === b[j + 1] && a[i + 1] === b[j]) {
        i += 2;
        j += 2;
      } else if (a.length > b.length) i += 1;
      else if (b.length > a.length) j += 1;
      else {
        i += 1;
        j += 1;
      }
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

function scoreField(haystack: string, tokens: string[], weight: number): number {
  const lower = haystack.toLowerCase();
  const words = lower.split(/[^a-z0-9]+/).filter(Boolean);
  let total = 0;
  for (const token of tokens) {
    if (!token) continue;
    if (lower.includes(token)) {
      total += weight;
      if (words.some((w) => w === token)) total += weight * 0.5;
    } else if (token.length >= 4 && words.some((w) => w.length >= 4 && editDistanceAtMostOne(token, w))) {
      // Lightweight typo tolerance for tokens >= 4 chars
      total += weight * 0.45;
    }
  }
  return total;
}

export function searchPlatform(query: string, limit = 18): SearchResult[] {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return [];

  const results: SearchResult[] = [];

  for (const lesson of ALL_LESSONS) {
    const score =
      scoreField(lesson.title, tokens, 6) +
      scoreField(lesson.tags.join(' '), tokens, 4) +
      scoreField(lesson.summary, tokens, 2.5);
    if (score > 0) {
      results.push({
        id: `lesson:${lesson.id}`,
        kind: 'lesson',
        title: lesson.title,
        subtitle: `${lesson.difficulty} · ${lesson.estimatedMinutes} min lesson`,
        score,
        targetId: lesson.id,
      });
    }
  }

  for (const lab of LAB_CATALOG) {
    const score =
      scoreField(lab.title, tokens, 5.5) +
      scoreField(lab.domain, tokens, 3) +
      scoreField(lab.summary, tokens, 2.5);
    if (score > 0) {
      results.push({
        id: `lab:${lab.id}`,
        kind: 'lab',
        title: lab.title,
        subtitle: `Interactive lab · ${lab.domain}`,
        score,
        targetId: lab.id,
      });
    }
  }

  for (const cs of CASE_STUDIES) {
    const score =
      scoreField(cs.title, tokens, 5) +
      scoreField(cs.domain, tokens, 3) +
      scoreField(cs.summary, tokens, 2);
    if (score > 0) {
      results.push({
        id: `case:${cs.id}`,
        kind: 'case-study',
        title: cs.title,
        subtitle: `Case study · ${cs.scaleTargets.peakRps} peak`,
        score,
        targetId: cs.presetId,
      });
    }
  }

  for (const iq of INTERVIEW_QUESTIONS) {
    const score =
      scoreField(iq.prompt, tokens, 3.5) +
      scoreField(iq.category, tokens, 3) +
      scoreField(iq.keyPoints.join(' '), tokens, 1.8);
    if (score > 0) {
      results.push({
        id: `iq:${iq.id}`,
        kind: 'interview',
        title: iq.prompt,
        subtitle: `${iq.category} · ${iq.difficulty} interview`,
        score,
        targetId: iq.id,
      });
    }
  }

  for (const res of RESOURCE_LIBRARY) {
    const score =
      scoreField(res.title, tokens, 4.5) +
      scoreField(res.domain, tokens, 2.5) +
      scoreField(res.description, tokens, 1.8);
    if (score > 0) {
      results.push({
        id: `res:${res.id}`,
        kind: 'resource',
        title: res.title,
        subtitle: `${res.kind.toUpperCase()} · ${res.authorOrOrg}`,
        score,
        targetId: res.id,
      });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit);
}
