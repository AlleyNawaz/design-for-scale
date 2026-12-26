import { isValidTimestamp } from './time';
import type { ActivityEvent } from './types';

export function sortActivityEvents(events: ActivityEvent[]): ActivityEvent[] {
  const seen = new Set<string>();
  return events
    .filter((event) => {
      if (!isValidTimestamp(event.at)) return false;
      if (seen.has(event.id)) return false;
      seen.add(event.id);
      return true;
    })
    .sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id));
}

export function paginateActivity(events: ActivityEvent[], page: number, pageSize: number): {
  items: ActivityEvent[];
  page: number;
  pageCount: number;
  total: number;
} {
  const sorted = sortActivityEvents(events);
  const safeSize = Math.max(1, pageSize);
  const pageCount = Math.max(1, Math.ceil(sorted.length / safeSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const start = (safePage - 1) * safeSize;
  return {
    items: sorted.slice(start, start + safeSize),
    page: safePage,
    pageCount,
    total: sorted.length,
  };
}
