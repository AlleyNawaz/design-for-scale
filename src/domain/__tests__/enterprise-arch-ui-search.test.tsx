import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EnterpriseArchView } from '@/components/curriculum/enterprise-arch-view';
import {
  EA_CASE_STUDIES_25,
  EA_DIAGRAMS_62,
  EA_GLOSSARY_42,
  EA_LAB_SPECS,
  EA_LEARNING_PATHS_10,
  EA_PROJECTS_20,
  EA_QUESTIONS_60,
  loadAllEaCourses,
} from '@/data/enterprise-arch';
import { searchPlatform } from '@/domain/search';

describe('Step 20 Enterprise Architecture data, UI, and search', () => {
  it('exposes exact planned artifact counts with no duplicates', async () => {
    const courses = await loadAllEaCourses();
    expect(courses).toHaveLength(36);
    expect(new Set(courses.map((c) => c.id)).size).toBe(36);
    expect(EA_LEARNING_PATHS_10).toHaveLength(10);
    expect(EA_PROJECTS_20).toHaveLength(20);
    expect(EA_CASE_STUDIES_25).toHaveLength(25);
    expect(EA_DIAGRAMS_62).toHaveLength(62);
    expect(EA_GLOSSARY_42).toHaveLength(42);
    expect(EA_LAB_SPECS).toHaveLength(35);
    expect(EA_QUESTIONS_60).toHaveLength(60);
    expect(new Set(EA_QUESTIONS_60.map((q) => q.id)).size).toBe(60);
  });

  it('indexes Step 20 labs, projects, case studies, and glossary in searchPlatform', () => {
    expect(searchPlatform('Strangler Fig', 25).some((r) => r.id.startsWith('ea'))).toBe(true);
    expect(searchPlatform('Bounded Context', 25).some((r) => r.id.startsWith('ea'))).toBe(true);
    expect(searchPlatform('Conway', 25).some((r) => r.id.startsWith('ea'))).toBe(true);
  });

  it('renders EnterpriseArchView and navigates across tabs including paginated Q&A', async () => {
    const user = userEvent.setup();
    render(<EnterpriseArchView onOpenLesson={vi.fn()} onOpenEaLabs={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Course 1:/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('tab', { name: /Q&A \(60\)/i }));
    expect(screen.getByText(/Showing 15 of 60/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/page 2\/4/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Case Studies \(25\)/i }));
    expect(screen.getByText(/Amazon Prime Video Audio\/Video Monitor Consolidation/i)).toBeInTheDocument();
  });
});
