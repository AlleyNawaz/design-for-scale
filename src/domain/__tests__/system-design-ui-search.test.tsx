import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SystemDesignView } from '@/components/curriculum/system-design-view';
import {
  loadAllSdCaseStudies,
  loadAllSdCourses,
  SD_CALCULATIONS_22,
  SD_DIAGRAMS_104,
  SD_GLOSSARY,
  SD_LAB_SPECS,
  SD_LEARNING_PATHS_12,
  SD_LLD_EXERCISES_25,
  SD_PROJECTS_20,
  SD_QUESTIONS_120,
} from '@/data/system-design';
import { PRESET_BLUEPRINTS } from '@/domain/presets';
import { runArchitectureReview } from '@/domain/sd-validator';
import { searchPlatform } from '@/domain/search';

describe('Step 21 System Design Mastery data, workbench, UI, and search', () => {
  it('exposes exact artifact counts with zero duplicate IDs', async () => {
    const courses = await loadAllSdCourses();
    const cases = await loadAllSdCaseStudies();
    expect(courses).toHaveLength(36);
    expect(new Set(courses.map((c) => c.id)).size).toBe(36);
    expect(cases).toHaveLength(40);
    expect(SD_LLD_EXERCISES_25).toHaveLength(25);
    expect(SD_PROJECTS_20).toHaveLength(20);
    expect(SD_LAB_SPECS).toHaveLength(50);
    expect(SD_DIAGRAMS_104).toHaveLength(104);
    expect(SD_CALCULATIONS_22).toHaveLength(22);
    expect(SD_LEARNING_PATHS_12).toHaveLength(12);
    expect(SD_QUESTIONS_120).toHaveLength(120);
    expect(SD_GLOSSARY.length).toBeGreaterThanOrEqual(250);
    expect(PRESET_BLUEPRINTS.length).toBeGreaterThanOrEqual(18);
  });

  it('runs deterministic Architecture Review on workbench blueprints', () => {
    const pay = PRESET_BLUEPRINTS.find((b) => b.id === 'payment-system')!;
    const review = runArchitectureReview(pay);
    expect(review.scorePct).toBeGreaterThanOrEqual(75);
    expect(review.disclaimer).toMatch(/rule-based/i);
  });

  it('indexes Step 21 assets in searchPlatform', () => {
    expect(searchPlatform('Parking Lot', 25).some((r) => r.id.startsWith('sd'))).toBe(true);
    expect(searchPlatform('Geohash', 25).some((r) => r.id.startsWith('sd'))).toBe(true);
  });

  it('renders SystemDesignView across tabs including simulator, cases, LLD, and paginated Q&A', async () => {
    const user = userEvent.setup();
    render(<SystemDesignView onOpenLesson={vi.fn()} onOpenSdLabs={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Course 1:/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('tab', { name: /Methodology & Simulator/i }));
    expect(screen.getByText(/Deterministic Rubric Interview Simulator/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Case Studies \(40\)/i }));
    expect(await screen.findByRole('heading', { name: 'URL Shortener' })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Q&A \(120\)/i }));
    expect(screen.getByText(/Showing 20 of 120/i)).toBeInTheDocument();
  });
});
