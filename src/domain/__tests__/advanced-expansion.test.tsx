import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AdvancedExpansionView } from '@/components/curriculum/advanced-expansion-view';
import {
  ADVANCED_PROJECTS_30,
  EMERGING_TECH_25,
  INDUSTRY_DOMAINS_6,
  KNOWLEDGE_GRAPH_NODES,
  RESEARCH_TRACKS_12,
  SPECIALIZATIONS_20,
} from '@/data/advanced-expansion';
import { searchPlatform } from '@/domain/search';

describe('Step 25 Advanced Specializations, Emerging Tech & Research Lab', () => {
  it('exposes exact planned counts with zero duplicate IDs', () => {
    expect(SPECIALIZATIONS_20).toHaveLength(20);
    expect(EMERGING_TECH_25).toHaveLength(25);
    expect(INDUSTRY_DOMAINS_6).toHaveLength(6);
    expect(RESEARCH_TRACKS_12).toHaveLength(12);
    expect(ADVANCED_PROJECTS_30).toHaveLength(30);
    expect(KNOWLEDGE_GRAPH_NODES).toHaveLength(18);
    expect(new Set(ADVANCED_PROJECTS_30.map((p) => p.id)).size).toBe(30);
  });

  it('switches tabs and navigates the knowledge graph', async () => {
    const user = userEvent.setup();
    render(<AdvancedExpansionView onOpenLesson={vi.fn()} />);

    await user.click(screen.getByRole('tab', { name: /Emerging Tech \(25\)/i }));
    expect(screen.getByText(/WebAssembly \(Wasm\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Knowledge Graph \(18\)/i }));
    await user.click(screen.getByRole('button', { name: 'RAG & Evaluation' }));
    expect(screen.getByText(/Neural Nets & Transformers, Embeddings & Vector Search/i)).toBeInTheDocument();
  });

  it('indexes specializations and emerging tech in searchPlatform', () => {
    expect(searchPlatform('WebAssembly', 25).some((r) => r.id.startsWith('et:'))).toBe(true);
    expect(searchPlatform('Formal Methods', 25).some((r) => r.id.startsWith('sp:'))).toBe(true);
  });
});
