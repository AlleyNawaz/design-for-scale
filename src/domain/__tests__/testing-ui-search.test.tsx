import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TestingView } from '@/components/curriculum/testing-view';
import { TestingLabsSuite } from '@/components/labs/testing-labs-suite';
import {
  loadAllTestingCourses,
  TESTING_CASE_STUDIES_20,
  TESTING_DIAGRAMS_62,
  TESTING_GLOSSARY_45,
  TESTING_LAB_SPECS,
  TESTING_LEARNING_PATHS_15,
  TESTING_PROJECTS_27,
} from '@/data/testing';
import { searchPlatform } from '@/domain/search';

describe('Step 19 Software Testing & QE UI and Search integration', () => {
  it('loads 36 courses, 15 paths, 55 labs, 27 projects, 20 cases, 62 diagrams, and 45 glossary terms', async () => {
    const courses = await loadAllTestingCourses();
    expect(courses).toHaveLength(36);
    expect(TESTING_LEARNING_PATHS_15).toHaveLength(15);
    expect(TESTING_LAB_SPECS).toHaveLength(55);
    expect(TESTING_PROJECTS_27).toHaveLength(27);
    expect(TESTING_CASE_STUDIES_20).toHaveLength(20);
    expect(TESTING_DIAGRAMS_62).toHaveLength(62);
    expect(TESTING_GLOSSARY_45).toHaveLength(45);
  });

  it('indexes Step 19 testing concepts in global searchPlatform', () => {
    expect(searchPlatform('Mutation Score').length).toBeGreaterThan(0);
    expect(searchPlatform('Contract Testing').length).toBeGreaterThan(0);
    expect(searchPlatform('Flaky Test').length).toBeGreaterThan(0);
    expect(searchPlatform('Soak Testing').length).toBeGreaterThan(0);
  });

  it('renders TestingView tabs and interactive TestingLabsSuite', async () => {
    const user = userEvent.setup();
    render(<TestingView onOpenLesson={vi.fn()} onOpenTestingLabs={vi.fn()} />);
    expect(await screen.findByText(/Course 1: Software Quality Engineering Foundations/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Learning Paths \(15\)/i }));
    expect(screen.getByText(/Beginner to Software Tester/i)).toBeInTheDocument();

    render(<TestingLabsSuite onOpenLesson={vi.fn()} />);
    expect(screen.getByRole('heading', { name: /1\. Software Testing Lifecycle Explorer/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Performance' }));
    expect(screen.getByRole('heading', { name: /33\. Load Testing Workload Calculator/i })).toBeInTheDocument();
  });
});
