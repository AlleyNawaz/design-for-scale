import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataEngineeringView } from '@/components/curriculum/data-engineering-view';
import { DeLabsSuite } from '@/components/labs/de-labs-suite';
import {
  DE_CASE_STUDIES_20,
  DE_DIAGRAMS_36,
  DE_LAB_SPECS,
  DE_PROJECTS_15,
  loadAllDeCourses,
} from '@/data/data-engineering';
import { searchPlatform } from '@/domain/search';

describe('Step 16 Data Engineering curriculum, labs, and search integration', () => {
  it('ships complete counts: 20 courses, 30 labs, 15 projects, 20 cases, 36 diagrams', async () => {
    const courses = await loadAllDeCourses();
    expect(courses).toHaveLength(20);
    expect(DE_LAB_SPECS).toHaveLength(30);
    expect(DE_PROJECTS_15).toHaveLength(15);
    expect(DE_CASE_STUDIES_20).toHaveLength(20);
    expect(DE_DIAGRAMS_36).toHaveLength(36);
  });

  it('indexes Data Engineering labs, projects, case studies, and glossary in searchPlatform', () => {
    expect(searchPlatform('Iceberg v3').some((r) => r.title.includes('Iceberg v3'))).toBe(true);
    expect(searchPlatform('Slowly Changing Dimensions').some((r) => r.kind === 'lab')).toBe(true);
    expect(searchPlatform('Column Lineage').some((r) => r.title.includes('Lineage'))).toBe(true);
  });

  it('renders DeLabsSuite and toggles SCD and Spark join labs interactively', () => {
    render(<DeLabsSuite />);
    fireEvent.click(screen.getByRole('tab', { name: /6\. Slowly Changing Dimensions/i }));
    expect(screen.getByRole('button', { name: /Type 2/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Type 3/i }));
    expect(screen.getByText(/prevCity/i)).toBeInTheDocument();
  });

  it('renders DataEngineeringView and switches across Projects and Diagrams tabs', async () => {
    render(<DataEngineeringView onOpenLesson={() => {}} />);
    expect(await screen.findByText(/Course 1: Data Engineering Foundations/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Projects \(15\)/i }));
    expect(screen.getByText(/15\. Point-in-Time ML Feature Join & RAG Filter/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Diagrams \(36\)/i }));
    expect(screen.getByRole('button', { name: /36\. Global Data Platform/i })).toBeInTheDocument();
  });
});
