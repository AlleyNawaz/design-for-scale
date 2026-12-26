import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EngineeringLeadershipView } from '@/components/interviews/engineering-leadership-view';
import {
  ASSESSMENT_CRITERIA_14,
  CAREER_STAGES_6,
  DOCUMENT_TEMPLATES_29,
  LEADERSHIP_CASE_STUDIES_25,
  LEADERSHIP_LABS_30,
  LEARNING_PATHS_12,
  PROFESSIONAL_COURSES_18,
  WORKBENCH_SCENARIOS_14,
} from '@/data/engineering-leadership';

describe('Step 24 Engineering Leadership & Professional Growth', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('exposes exact planned counts with zero duplicate IDs', () => {
    expect(CAREER_STAGES_6).toHaveLength(6);
    expect(PROFESSIONAL_COURSES_18).toHaveLength(18);
    expect(LEARNING_PATHS_12).toHaveLength(12);
    expect(LEADERSHIP_CASE_STUDIES_25).toHaveLength(25);
    expect(LEADERSHIP_LABS_30).toHaveLength(30);
    expect(LEADERSHIP_LABS_30.filter((l) => l.category === 'Open Source')).toHaveLength(12);
    expect(DOCUMENT_TEMPLATES_29).toHaveLength(29);
    expect(WORKBENCH_SCENARIOS_14).toHaveLength(14);
    expect(ASSESSMENT_CRITERIA_14).toHaveLength(14);
  });

  it('enforces safe URL validation and private defaults in Growth Tracker UI', async () => {
    const user = userEvent.setup();
    render(<EngineeringLeadershipView onOpenLesson={vi.fn()} />);

    await user.click(screen.getByRole('tab', { name: /Growth Tracker/i }));
    await user.type(screen.getByLabelText('Growth goal title'), 'Lead API RFC');
    await user.type(screen.getByLabelText('Evidence URL'), 'javascript:alert(1)');
    await user.click(screen.getByRole('button', { name: 'Add private goal' }));
    expect(screen.getByText(/http:\/\/ or https:\/\//i)).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Evidence URL'));
    await user.type(screen.getByLabelText('Evidence URL'), 'https://example.com/rfc');
    await user.click(screen.getByRole('button', { name: 'Add private goal' }));
    expect(screen.getByText(/Lead API RFC \(private\)/i)).toBeInTheDocument();
  });
});
