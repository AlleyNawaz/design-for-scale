import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchIrView } from '@/components/curriculum/search-ir-view';
import { SearchIrLabsSuite } from '@/components/labs/search-ir-labs-suite';
import {
  loadAllSearchIrCourses,
  SEARCH_IR_CASE_STUDIES_20,
  SEARCH_IR_DIAGRAMS_42,
  SEARCH_IR_GLOSSARY,
  SEARCH_IR_LAB_SPECS,
  SEARCH_IR_PROJECTS_18,
} from '@/data/search-ir';
import { searchPlatform } from '@/domain/search';

describe('Step 17 Search, IR, Vector & Geospatial UI and Search integration', () => {
  it('loads all 22 courses, 40 labs, 18 projects, 20 cases, 42 diagrams, and 32 glossary entries', async () => {
    const courses = await loadAllSearchIrCourses();
    expect(courses).toHaveLength(22);
    expect(SEARCH_IR_LAB_SPECS).toHaveLength(40);
    expect(SEARCH_IR_PROJECTS_18).toHaveLength(18);
    expect(SEARCH_IR_CASE_STUDIES_20).toHaveLength(20);
    expect(SEARCH_IR_DIAGRAMS_42).toHaveLength(42);
    expect(SEARCH_IR_GLOSSARY.length).toBeGreaterThanOrEqual(30);
  });

  it('indexes Step 17 search, vector, and geospatial terms in global searchPlatform', () => {
    expect(searchPlatform('BM25').length).toBeGreaterThan(0);
    expect(searchPlatform('HNSW').length).toBeGreaterThan(0);
    expect(searchPlatform('PMTiles').length).toBeGreaterThan(0);
    expect(searchPlatform('Geohash').length).toBeGreaterThan(0);
  });

  it('renders SearchIrView tabs and interactive SearchIrLabsSuite', async () => {
    const user = userEvent.setup();
    render(<SearchIrView onOpenLesson={vi.fn()} onOpenSearchLabs={vi.fn()} />);
    expect(await screen.findByText(/Course 1: Search Engineering Fundamentals/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Diagrams \(42\)/i }));
    expect(screen.getByRole('button', { name: /1\. Search Request Lifecycle/i })).toBeInTheDocument();

    render(<SearchIrLabsSuite onOpenLesson={vi.fn()} />);
    expect(screen.getByRole('heading', { name: /1\. Build an Inverted Index/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'OR' }));
    expect(screen.getByText(/search OR bm25/i)).toBeInTheDocument();
  });
});
