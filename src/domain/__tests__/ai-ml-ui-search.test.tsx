import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AiMlView } from '@/components/curriculum/ai-ml-view';
import { AiMlLabsSuite } from '@/components/labs/ai-ml-labs-suite';
import {
  AI_CASE_STUDIES_20,
  AI_DIAGRAMS_64,
  AI_GLOSSARY_40,
  AI_LEARNING_PATHS_14,
  AI_ML_LAB_SPECS,
  AI_PROJECTS_29,
  loadAllAiCourses,
} from '@/data/ai-ml';
import { searchPlatform } from '@/domain/search';

describe('Step 18 AI, ML, LLM & Agents UI and Search integration', () => {
  it('loads all 35 courses, 14 paths, 54 labs, 29 projects, 20 cases, 64 diagrams, and 40 glossary terms', async () => {
    const courses = await loadAllAiCourses();
    expect(courses).toHaveLength(35);
    expect(AI_LEARNING_PATHS_14).toHaveLength(14);
    expect(AI_ML_LAB_SPECS).toHaveLength(54);
    expect(AI_PROJECTS_29).toHaveLength(29);
    expect(AI_CASE_STUDIES_20).toHaveLength(20);
    expect(AI_DIAGRAMS_64).toHaveLength(64);
    expect(AI_GLOSSARY_40).toHaveLength(40);
  });

  it('indexes Step 18 AI/ML/LLM/Agent concepts in global searchPlatform', () => {
    expect(searchPlatform('LoRA').length).toBeGreaterThan(0);
    expect(searchPlatform('PagedAttention').length).toBeGreaterThan(0);
    expect(searchPlatform('Excessive Agency').length).toBeGreaterThan(0);
    expect(searchPlatform('Perplexity').length).toBeGreaterThan(0);
  });

  it('renders AiMlView tabs and interactive AiMlLabsSuite', async () => {
    const user = userEvent.setup();
    render(<AiMlView onOpenLesson={vi.fn()} onOpenAiLabs={vi.fn()} />);
    expect(await screen.findByText(/Course 1: Artificial Intelligence Foundations/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Learning Paths \(14\)/i }));
    expect(screen.getByText(/Beginner to Machine Learning Engineer/i)).toBeInTheDocument();

    render(<AiMlLabsSuite onOpenLesson={vi.fn()} />);
    expect(screen.getByRole('heading', { name: /1\. Vector and Matrix Explorer/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'LLMs' }));
    expect(screen.getByRole('heading', { name: /26\. Tokenizer Explorer/i })).toBeInTheDocument();
  });
});
