import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CareerPrepView } from '@/components/interviews/career-prep-view';
import {
  CAREER_TRACKS_5,
  CODING_PATTERNS_18,
  CODING_PROBLEMS_60,
  DSA_MODULES_17,
  ROLE_PREP_PATHS_20,
} from '@/data/career-prep';
import { searchPlatform } from '@/domain/search';
import { LearningProvider } from '@/state/learning-store';

describe('Step 23 Career Prep Hub & search', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('exposes exact planned counts with zero duplicates', () => {
    expect(CAREER_TRACKS_5).toHaveLength(5);
    expect(DSA_MODULES_17).toHaveLength(17);
    expect(CODING_PATTERNS_18).toHaveLength(18);
    expect(CODING_PROBLEMS_60).toHaveLength(60);
    expect(new Set(CODING_PROBLEMS_60.map((p) => p.id)).size).toBe(60);
    expect(ROLE_PREP_PATHS_20).toHaveLength(20);
  });

  it('indexes coding problems and role prep paths in searchPlatform', () => {
    expect(searchPlatform('Trapping Rain Water', 25).some((r) => r.id.startsWith('cp:'))).toBe(true);
    expect(searchPlatform('Backend Engineer', 25).some((r) => r.id.startsWith('role:'))).toBe(true);
  });

  it('navigates Coding Bank, Resume Builder, and private Job Tracker with URL guard', async () => {
    const user = userEvent.setup();
    render(
      <LearningProvider>
        <CareerPrepView onOpenLesson={vi.fn()} />
      </LearningProvider>,
    );

    await user.click(screen.getByRole('tab', { name: /Coding Bank \(60\)/i }));
    expect(screen.getByText(/Non-Execution Mode/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Job Tracker/i }));
    await user.type(screen.getByLabelText('Company name'), 'ExampleCo');
    await user.type(screen.getByLabelText('Job role'), 'SWE');
    await user.type(screen.getByLabelText('Job posting URL'), 'javascript:alert(1)');
    await user.click(screen.getByRole('button', { name: 'Add private application' }));
    expect(screen.getByText(/http:\/\/ or https:\/\//i)).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Job posting URL'));
    await user.type(screen.getByLabelText('Job posting URL'), 'https://example.com/jobs/42');
    await user.click(screen.getByRole('button', { name: 'Add private application' }));
    expect(screen.getByText(/ExampleCo · SWE/i)).toBeInTheDocument();
  });
});
