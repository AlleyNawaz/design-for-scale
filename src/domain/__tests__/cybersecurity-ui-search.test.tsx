import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CyberLabsSuite } from '@/components/labs/cyber-labs-suite';
import { CybersecurityView } from '@/components/curriculum/cybersecurity-view';
import {
  CYBER_CASE_STUDIES_20,
  CYBER_DIAGRAMS_34,
  CYBER_LAB_SPECS,
  CYBER_PROJECTS_15,
  loadAllCyberCourses,
} from '@/data/cybersecurity';
import { searchPlatform } from '@/domain/search';

describe('Step 14 Cybersecurity curriculum, labs, and search integration', () => {
  it('ships complete counts: 20 courses, 30 labs, 15 projects, 20 cases, 34 diagrams', async () => {
    const courses = await loadAllCyberCourses();
    expect(courses).toHaveLength(20);
    expect(CYBER_LAB_SPECS).toHaveLength(30);
    expect(CYBER_PROJECTS_15).toHaveLength(15);
    expect(CYBER_CASE_STUDIES_20).toHaveLength(20);
    expect(CYBER_DIAGRAMS_34).toHaveLength(34);
  });

  it('indexes cybersecurity labs, projects, case studies, and glossary in searchPlatform', () => {
    expect(searchPlatform('Equifax').some((r) => r.title.includes('Equifax'))).toBe(true);
    expect(searchPlatform('Argon2id').some((r) => r.title.includes('Argon2id'))).toBe(true);
    expect(searchPlatform('AI Application Threat Modelling').some((r) => r.kind === 'lab')).toBe(true);
    expect(searchPlatform('Guardrail').some((r) => r.title.includes('Guardrail'))).toBe(true);
  });

  it('renders CyberLabsSuite and allows switching to AI threat modelling lab', () => {
    render(<CyberLabsSuite />);
    expect(screen.getByText(/1\. CIA Triad and Security Control Simulator/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /30\. AI Application Threat Modelling/i }));
    expect(screen.getByText(/Open LLM:2025 Risks: 5/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Separate Data\/Prompt: OFF/i }));
    expect(screen.getByText(/Open LLM:2025 Risks: 4/i)).toBeInTheDocument();
  });

  it('renders CybersecurityView and switches across Projects, Cases, and Diagrams tabs', async () => {
    render(<CybersecurityView onOpenLesson={() => {}} />);
    expect(await screen.findByText(/Course 1: Cybersecurity Foundations/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Projects \(15\)/i }));
    expect(screen.getByText(/15\. Secure AI Application Guardrail Engine/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Diagrams \(34\)/i }));
    expect(screen.getByRole('button', { name: /34\. Secure AI Agent Architecture/i })).toBeInTheDocument();
  });
});
