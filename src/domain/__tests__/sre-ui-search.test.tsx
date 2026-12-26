import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SreView } from '@/components/curriculum/sre-view';
import { SreLabsSuite } from '@/components/labs/sre-labs-suite';
import {
  loadAllSreCourses,
  SRE_CASE_STUDIES_20,
  SRE_DIAGRAMS_33,
  SRE_LAB_SPECS,
  SRE_PROJECTS_15,
} from '@/data/sre';
import { searchPlatform } from '@/domain/search';

describe('Step 15 SRE curriculum, labs, and search integration', () => {
  it('ships complete counts: 20 courses, 30 labs, 15 projects, 20 cases, 33 diagrams', async () => {
    const courses = await loadAllSreCourses();
    expect(courses).toHaveLength(20);
    expect(SRE_LAB_SPECS).toHaveLength(30);
    expect(SRE_PROJECTS_15).toHaveLength(15);
    expect(SRE_CASE_STUDIES_20).toHaveLength(20);
    expect(SRE_DIAGRAMS_33).toHaveLength(33);
  });

  it('indexes SRE labs, projects, case studies, and glossary in searchPlatform', () => {
    expect(searchPlatform('GitLab').some((r) => r.title.includes('GitLab'))).toBe(true);
    expect(searchPlatform('Burn Rate').some((r) => r.title.includes('Burn Rate'))).toBe(true);
    expect(searchPlatform('Multi-Window Burn-Rate').some((r) => r.kind === 'lab')).toBe(true);
    expect(searchPlatform('Toil Tracker').some((r) => r.title.includes('Toil Tracker'))).toBe(true);
  });

  it('renders SreLabsSuite and toggles circuit breaker and burn-rate rules interactively', () => {
    render(<SreLabsSuite />);
    expect(screen.getByText(/1\. Availability and Downtime Calculator/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /17\. Circuit Breaker/i }));
    fireEvent.click(screen.getByRole('button', { name: /Record failure/i }));
    fireEvent.click(screen.getByRole('button', { name: /Record failure/i }));
    fireEvent.click(screen.getByRole('button', { name: /Record failure/i }));
    expect(screen.getByText(/State:/i)).toHaveTextContent('OPEN');
  });

  it('renders SreView and switches across Projects, Cases, and Diagrams tabs', async () => {
    render(<SreView onOpenLesson={() => {}} />);
    expect(await screen.findByText(/Course 1: Site Reliability Engineering Foundations/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Projects \(15\)/i }));
    expect(screen.getByText(/15\. Multi-Region Quorum & Cell Router/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Diagrams \(33\)/i }));
    expect(screen.getByRole('button', { name: /33\. End-to-End SRE Architecture/i })).toBeInTheDocument();
  });
});
