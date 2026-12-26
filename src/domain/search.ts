import { AI_CASE_STUDIES_20 } from '@/data/ai-ml/case-studies';
import { AI_GLOSSARY_40 } from '@/data/ai-ml/glossary';
import { AI_ML_LAB_SPECS } from '@/data/ai-ml/labs';
import { AI_PROJECTS_29 } from '@/data/ai-ml/projects';
import { DEEP_CASE_STUDIES } from '@/data/case-studies-deep';
import { CLOUD_CASE_STUDIES_20, CLOUD_CERT_PATHS, CLOUD_CONCEPTS_35, CLOUD_GLOSSARY_53 } from '@/data/cloud/reference';
import { CYBER_CASE_STUDIES_20 } from '@/data/cybersecurity/case-studies';
import { CYBER_GLOSSARY } from '@/data/cybersecurity/glossary';
import { CYBER_LAB_SPECS } from '@/data/cybersecurity/labs';
import { CYBER_PROJECTS_15 } from '@/data/cybersecurity/projects';
import { DE_CASE_STUDIES_20 } from '@/data/data-engineering/case-studies';
import { DE_GLOSSARY } from '@/data/data-engineering/glossary';
import { DE_LAB_SPECS } from '@/data/data-engineering/labs';
import { DE_PROJECTS_15 } from '@/data/data-engineering/projects';
import { DEVOPS_CASE_STUDIES_18, DEVOPS_GLOSSARY_30 } from '@/data/devops/reference';
import { SEARCH_IR_CASE_STUDIES_20 } from '@/data/search-ir/case-studies';
import { SEARCH_IR_GLOSSARY } from '@/data/search-ir/glossary';
import { SEARCH_IR_LAB_SPECS } from '@/data/search-ir/labs';
import { SEARCH_IR_PROJECTS_18 } from '@/data/search-ir/projects';
import { SRE_CASE_STUDIES_20 } from '@/data/sre/case-studies';
import { SRE_GLOSSARY } from '@/data/sre/glossary';
import { SRE_LAB_SPECS } from '@/data/sre/labs';
import { SRE_PROJECTS_15 } from '@/data/sre/projects';
import { TESTING_CASE_STUDIES_20 } from '@/data/testing/case-studies';
import { TESTING_GLOSSARY_45 } from '@/data/testing/glossary';
import { TESTING_LAB_SPECS } from '@/data/testing/labs';
import { TESTING_PROJECTS_27 } from '@/data/testing/projects';
import { EA_CASE_STUDIES_25 } from '@/data/enterprise-arch/case-studies';
import { EA_GLOSSARY_42 } from '@/data/enterprise-arch/glossary';
import { EA_LAB_SPECS } from '@/data/enterprise-arch/labs';
import { EA_PROJECTS_20 } from '@/data/enterprise-arch/projects';
import { SD_CALCULATIONS_22 } from '@/data/system-design/calculations';
import { SD_GLOSSARY } from '@/data/system-design/glossary';
import { SD_LAB_SPECS } from '@/data/system-design/labs';
import { SD_LLD_EXERCISES_25 } from '@/data/system-design/lld-exercises';
import { SD_PROJECTS_20 } from '@/data/system-design/projects';
import { RWE_IMPLEMENTATION_LABS_24 } from '@/data/real-world-projects/implementation-labs';
import { RWE_PROJECTS_PART1 } from '@/data/real-world-projects/projects-part1';
import { RWE_PROJECTS_PART2 } from '@/data/real-world-projects/projects-part2';
import { RWE_SCENARIOS_12 } from '@/data/real-world-projects/scenarios';
import { CODING_PROBLEMS_60 } from '@/data/career-prep/coding-problems';
import { ROLE_PREP_PATHS_20 } from '@/data/career-prep/tracks-roles-plans';
import { PROFESSIONAL_COURSES_18 } from '@/data/engineering-leadership/stages-and-courses';
import { LEADERSHIP_LABS_30 } from '@/data/engineering-leadership/labs-cases-templates';
import { EMERGING_TECH_25, SPECIALIZATIONS_20 } from '@/data/advanced-expansion/specializations-and-emerging';
import { DS_CASE_STUDIES_15, DS_CONCEPT_DEEP_DIVES, DS_GLOSSARY } from '@/data/distributed-systems/reference';
import { MESSAGING_CASE_STUDIES_18, MESSAGING_CONCEPTS, MESSAGING_GLOSSARY } from '@/data/messaging/reference';
import { CASE_STUDIES } from '@/data/curriculum/case-studies';
import { INTERVIEW_QUESTIONS } from '@/data/curriculum/interviews';
import { ALL_LESSONS } from '@/data/curriculum/lessons';
import { CURRICULUM_GLOSSARY } from '@/data/curriculum/glossary';
import { LAB_CATALOG } from '@/data/curriculum/paths';
import { RESOURCE_LIBRARY } from '@/data/curriculum/resources';
import { PUBLISHED_LESSON_SEARCH_INDEX } from '@/data/lessons-v2/published-search-index';
import { STRUCTURED_LESSON_IDS } from '@/data/lessons-v2';
import { ALL_ROADMAP_SECTIONS, ALL_ROADMAP_TOPICS } from '@/data/roadmap';
import { CASE_STUDY_CATALOG_40, ROADMAP_RESOURCES_PART24 } from '@/data/roadmap/sections-part3';
import { ENGINEERING_CASE_SEARCH_INDEX } from '@/data/engineering-cases/search-index';
import { STUDIO_PROJECT_SEARCH_INDEX } from '@/data/studio-projects/search-index';
import { PRACTICE_SEARCH_INDEX } from '@/data/practices';
import { COLLABORATION_SEARCH_INDEX } from '@/data/collaboration';

export type SearchResultKind = 'lesson' | 'topic' | 'lab' | 'case-study' | 'interview' | 'resource' | 'concept' | 'glossary' | 'practice' | 'collaboration';

export interface SearchResult {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  score: number;
  targetId: string;
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a === b) return true;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      edits += 1;
      if (edits > 1) return false;
      if (i + 1 < a.length && j + 1 < b.length && a[i] === b[j + 1] && a[i + 1] === b[j]) {
        i += 2;
        j += 2;
      } else if (a.length > b.length) i += 1;
      else if (b.length > a.length) j += 1;
      else {
        i += 1;
        j += 1;
      }
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

function scoreField(haystack: string, tokens: string[], weight: number): number {
  const lower = haystack.toLowerCase();
  const words = lower.split(/[^a-z0-9]+/).filter(Boolean);
  let total = 0;
  for (const token of tokens) {
    if (!token) continue;
    if (lower.includes(token)) {
      total += weight;
      if (words.some((w) => w === token)) total += weight * 0.5;
    } else if (token.length >= 4 && words.some((w) => w.length >= 4 && editDistanceAtMostOne(token, w))) {
      total += weight * 0.45;
    }
  }
  return total;
}

export function searchPlatform(query: string, limit = 20): SearchResult[] {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return [];

  const results: SearchResult[] = [];

  for (const lesson of ALL_LESSONS) {
    const score =
      scoreField(lesson.title, tokens, 7) +
      scoreField(lesson.tags.join(' '), tokens, 4.5) +
      scoreField(lesson.summary, tokens, 2.5);
    if (score > 0) {
      results.push({
        id: `lesson:${lesson.id}`,
        kind: 'lesson',
        title: lesson.title,
        subtitle: `${lesson.difficulty} · ${lesson.estimatedMinutes} min deep lesson`,
        score,
        targetId: lesson.id,
      });
    }
  }

  for (const lesson of PUBLISHED_LESSON_SEARCH_INDEX) {
    const score =
      scoreField(lesson.title, tokens, 7.2) +
      scoreField(lesson.tags.join(' '), tokens, 4.6) +
      scoreField(lesson.summary, tokens, 2.6) +
      scoreField(lesson.id, tokens, 5) +
      scoreField(lesson.courseId, tokens, 2);
    if (score > 0) {
      results.push({
        id: `structured:${lesson.id}`,
        kind: 'lesson',
        title: lesson.title,
        subtitle: `${lesson.difficulty} · ${lesson.courseId} · ${lesson.id}`,
        score,
        targetId: lesson.id,
      });
    }
  }

  for (const entry of CURRICULUM_GLOSSARY) {
    const score =
      scoreField(entry.term, tokens, 6.4) +
      scoreField(entry.definition, tokens, 3) +
      scoreField(entry.explanation, tokens, 1.8) +
      scoreField(entry.related.join(' '), tokens, 1.5);
    if (score > 0) {
      results.push({
        id: `curriculum-glossary:${entry.term}`,
        kind: 'glossary',
        title: entry.term,
        subtitle: `Curriculum glossary · ${entry.definition}`,
        score,
        targetId: entry.lessonIds[0],
      });
    }
  }

  for (const lab of LAB_CATALOG) {
    const score =
      scoreField(lab.title, tokens, 6) +
      scoreField(lab.domain, tokens, 3) +
      scoreField(lab.summary, tokens, 2.5);
    if (score > 0) {
      results.push({
        id: `lab:${lab.id}`,
        kind: 'lab',
        title: lab.title,
        subtitle: `Interactive lab · ${lab.domain}`,
        score,
        targetId: lab.id,
      });
    }
  }

  for (const study of ENGINEERING_CASE_SEARCH_INDEX) {
    const score =
      scoreField(study.title, tokens, 7.4) +
      scoreField(study.shortDescription, tokens, 2.8) +
      scoreField(`${study.domain} ${study.architectureType} ${study.organization} ${study.concepts}`, tokens, 3.2) +
      scoreField(study.id, tokens, 5);
    if (score > 0) {
      results.push({
        id: `ecs:${study.id}`,
        kind: 'case-study',
        title: study.title,
        subtitle: `Engineering case · ${study.domain} · ${study.organization}`,
        score: score + 1,
        targetId: study.id,
      });
    }
  }

  for (const practice of PRACTICE_SEARCH_INDEX) {
    const score =
      scoreField(practice.title, tokens, 7.1) +
      scoreField(practice.summary, tokens, 2.6) +
      scoreField(practice.id, tokens, 4.5);
    if (score > 0) {
      results.push({
        id: `prc:${practice.id}`,
        kind: 'practice',
        title: practice.title,
        subtitle: 'Professional practices',
        score: score + 1,
        targetId: practice.targetId,
      });
    }
  }

  for (const item of COLLABORATION_SEARCH_INDEX) {
    const score =
      scoreField(item.title, tokens, 7.0) +
      scoreField(item.summary, tokens, 2.5) +
      scoreField(item.id, tokens, 4.4);
    if (score > 0) {
      results.push({
        id: `col:${item.id}`,
        kind: 'collaboration',
        title: item.title,
        subtitle: 'Collaborative learning · official',
        score: score + 1,
        targetId: item.targetId,
      });
    }
  }

  for (const project of STUDIO_PROJECT_SEARCH_INDEX) {
    const score =
      scoreField(project.title, tokens, 7.3) +
      scoreField(project.shortDescription, tokens, 2.8) +
      scoreField(`${project.category} ${project.difficulty} ${project.technologies} ${project.objectives}`, tokens, 3.1) +
      scoreField(project.id, tokens, 5);
    if (score > 0) {
      results.push({
        id: `stu:${project.id}`,
        kind: 'case-study',
        title: project.title,
        subtitle: `Project Studio · ${project.category} · ${project.difficulty}`,
        score: score + 1,
        targetId: project.id,
      });
    }
  }

  for (const deep of DEEP_CASE_STUDIES) {
    const score =
      scoreField(deep.title, tokens, 7) +
      scoreField(deep.domain, tokens, 3.5) +
      scoreField(deep.summary, tokens, 2.5);
    if (score > 0) {
      results.push({
        id: `deep-case:${deep.id}`,
        kind: 'case-study',
        title: `${deep.title} (Deep guide)`,
        subtitle: `Case #${deep.catalogNumber} · Full math, API, schema & trade-offs`,
        score: score + 2,
        targetId: deep.presetId ?? `p-${deep.catalogNumber}`,
      });
    }
  }

  for (const cs of CASE_STUDIES) {
    const score =
      scoreField(cs.title, tokens, 5.5) +
      scoreField(cs.domain, tokens, 3) +
      scoreField(cs.summary, tokens, 2);
    if (score > 0) {
      results.push({
        id: `case:${cs.id}`,
        kind: 'case-study',
        title: cs.title,
        subtitle: `Interactive case study · ${cs.scaleTargets.peakRps} peak`,
        score,
        targetId: cs.presetId,
      });
    }
  }

  for (const item of CASE_STUDY_CATALOG_40) {
    if (item.presetId) continue;
    const score = scoreField(item.title, tokens, 4) + scoreField(item.focus.join(' '), tokens, 1.5);
    if (score > 0) {
      results.push({
        id: `p40:${item.id}`,
        kind: 'case-study',
        title: `#${item.number} ${item.title}`,
        subtitle: `Case study · ${item.level}`,
        score,
        targetId: item.id,
      });
    }
  }

  for (const topic of ALL_ROADMAP_TOPICS) {
    const score = scoreField(topic.title, tokens, 3.8) + scoreField(topic.subsectionTitle, tokens, 1);
    if (score > 0) {
      const sec = ALL_ROADMAP_SECTIONS.find((s) => s.number === topic.sectionNumber);
      results.push({
        id: `topic:${topic.id}`,
        kind: 'topic',
        title: topic.title,
        subtitle: `Section ${topic.sectionNumber}: ${sec?.title ?? ''} · ${topic.difficulty}`,
        score,
        targetId: topic.id,
      });
    }
  }

  for (const iq of INTERVIEW_QUESTIONS) {
    const score =
      scoreField(iq.prompt, tokens, 3.5) +
      scoreField(iq.category, tokens, 3) +
      scoreField(iq.keyPoints.join(' '), tokens, 1.5);
    if (score > 0) {
      results.push({
        id: `iq:${iq.id}`,
        kind: 'interview',
        title: iq.prompt,
        subtitle: `${iq.category} · ${iq.difficulty} interview`,
        score,
        targetId: iq.id,
      });
    }
  }

  for (const res of RESOURCE_LIBRARY) {
    const score =
      scoreField(res.title, tokens, 4.5) +
      scoreField(res.domain, tokens, 2.5) +
      scoreField(res.description, tokens, 1.8);
    if (score > 0) {
      results.push({
        id: `res:${res.id}`,
        kind: 'resource',
        title: res.title,
        subtitle: `${res.kind.toUpperCase()} · ${res.authorOrOrg}`,
        score,
        targetId: res.id,
      });
    }
  }

  for (const res of ROADMAP_RESOURCES_PART24) {
    if (RESOURCE_LIBRARY.some((r) => r.url.replace(/\/$/, '') === res.url.replace(/\/$/, ''))) continue;
    const score = scoreField(res.title, tokens, 4) + scoreField(res.description, tokens, 1.5);
    if (score > 0) {
      results.push({
        id: `r24:${res.id}`,
        kind: 'resource',
        title: res.title,
        subtitle: `${res.category === 'official' ? 'Official' : 'Third-party'} · ${res.kind}`,
        score,
        targetId: res.id,
      });
    }
  }

  for (const concept of DS_CONCEPT_DEEP_DIVES) {
    const score =
      scoreField(concept.term, tokens, 6.2) +
      scoreField(concept.synonyms.join(' '), tokens, 4.5) +
      scoreField(concept.definition, tokens, 2.2);
    if (score > 0) {
      results.push({
        id: `concept:${concept.id}`,
        kind: 'concept',
        title: concept.term,
        subtitle: `Distributed Systems concept -> ${concept.lessonId}`,
        score,
        targetId: concept.lessonId,
      });
    }
  }

  for (const cs of DS_CASE_STUDIES_15) {
    const score =
      scoreField(cs.title, tokens, 5.2) +
      scoreField(cs.consistency, tokens, 2.2) +
      scoreField(cs.recovery, tokens, 2.0);
    if (score > 0) {
      results.push({
        id: `dscs:${cs.id}`,
        kind: 'case-study',
        title: cs.title,
        subtitle: `Hypothetical DS case · ${cs.consistency}`,
        score,
        targetId: cs.lessonId,
      });
    }
  }

  for (const g of DS_GLOSSARY) {
    const score = scoreField(g.term, tokens, 4.2) + scoreField(g.definition, tokens, 1.6);
    if (score > 0) {
      results.push({
        id: `glossary:${g.term}`,
        kind: 'glossary',
        title: g.term,
        subtitle: `Glossary · ${g.definition}`,
        score,
        targetId: g.lessonId,
      });
    }
  }

  for (const mc of MESSAGING_CONCEPTS) {
    const score =
      scoreField(mc.term, tokens, 6.2) +
      scoreField(mc.synonyms.join(' '), tokens, 4.5) +
      scoreField(mc.definition, tokens, 2.2);
    if (score > 0) {
      results.push({
        id: `mconcept:${mc.id}`,
        kind: 'concept',
        title: mc.term,
        subtitle: `Messaging concept -> ${mc.lessonId}`,
        score,
        targetId: mc.lessonId,
      });
    }
  }

  for (const cs of MESSAGING_CASE_STUDIES_18) {
    const score =
      scoreField(cs.title, tokens, 5.2) +
      scoreField(cs.brokerChoice, tokens, 2.2) +
      scoreField(cs.delivery, tokens, 1.8);
    if (score > 0) {
      results.push({
        id: `mqcs:${cs.id}`,
        kind: 'case-study',
        title: cs.title,
        subtitle: `Hypothetical Messaging case · ${cs.brokerChoice}`,
        score,
        targetId: cs.lessonId,
      });
    }
  }

  for (const g of MESSAGING_GLOSSARY) {
    const score = scoreField(g.term, tokens, 4.2) + scoreField(g.definition, tokens, 1.6);
    if (score > 0) {
      results.push({
        id: `mglossary:${g.term}`,
        kind: 'glossary',
        title: g.term,
        subtitle: `Glossary · ${g.definition}`,
        score,
        targetId: g.lessonId,
      });
    }
  }

  for (const cc of CLOUD_CONCEPTS_35) {
    const score =
      scoreField(cc.term, tokens, 6.2) +
      scoreField(cc.synonyms.join(' '), tokens, 4.5) +
      scoreField(cc.definition, tokens, 2.2);
    if (score > 0) {
      results.push({
        id: `cconcept:${cc.id}`,
        kind: 'concept',
        title: cc.term,
        subtitle: `Cloud concept -> ${cc.lessonId}`,
        score,
        targetId: cc.lessonId,
      });
    }
  }

  for (const cs of CLOUD_CASE_STUDIES_20) {
    const score =
      scoreField(cs.title, tokens, 5.2) +
      scoreField(`${cs.aws} ${cs.azure} ${cs.gcp}`, tokens, 2.5);
    if (score > 0) {
      results.push({
        id: `ccs:${cs.id}`,
        kind: 'case-study',
        title: cs.title,
        subtitle: `Hypothetical Cloud case · ${cs.keyTradeoff}`,
        score,
        targetId: cs.lessonId,
      });
    }
  }

  for (const cert of CLOUD_CERT_PATHS) {
    const score = scoreField(cert.title, tokens, 4.2) + scoreField(cert.provider, tokens, 2.5);
    if (score > 0) {
      results.push({
        id: `cert:${cert.provider}:${cert.title}`,
        kind: 'resource',
        title: cert.title,
        subtitle: `${cert.provider} ${cert.level} · Prep guide only`,
        score,
        targetId: cert.mappedLessons[0],
      });
    }
  }

  for (const g of CLOUD_GLOSSARY_53) {
    const score = scoreField(g.term, tokens, 4.2) + scoreField(g.definition, tokens, 1.6);
    if (score > 0) {
      results.push({
        id: `cglossary:${g.term}`,
        kind: 'glossary',
        title: g.term,
        subtitle: `Glossary · ${g.definition}`,
        score,
        targetId: g.lessonId,
      });
    }
  }

  for (const cs of DEVOPS_CASE_STUDIES_18) {
    const score =
      scoreField(cs.title, tokens, 5.2) +
      scoreField(`${cs.symptoms} ${cs.rootCause}`, tokens, 2.2);
    if (score > 0) {
      results.push({
        id: `docs:${cs.id}`,
        kind: 'case-study',
        title: cs.title,
        subtitle: `Educational simulation · ${cs.rootCause}`,
        score,
        targetId: cs.lessonId,
      });
    }
  }

  for (const d of DEVOPS_GLOSSARY_30) {
    const score =
      scoreField(d.term, tokens, 5.5) +
      scoreField(d.synonyms.join(' '), tokens, 4.0) +
      scoreField(d.definition, tokens, 1.8);
    if (score > 0) {
      results.push({
        id: `doglossary:${d.term}`,
        kind: 'glossary',
        title: d.term,
        subtitle: `DevOps Glossary · ${d.definition}`,
        score,
        targetId: d.lessonId,
      });
    }
  }

  for (const lab of CYBER_LAB_SPECS) {
    const score =
      scoreField(lab.title, tokens, 5.8) +
      scoreField(lab.objective, tokens, 2.2) +
      scoreField(lab.courseId, tokens, 2.0);
    if (score > 0) {
      results.push({
        id: `cyblab:${lab.id}`,
        kind: 'lab',
        title: `${lab.title} (Security)`,
        subtitle: `Cybersecurity lab · ${lab.courseId} · ${lab.difficulty}`,
        score,
        targetId: 'supply-chain-dora',
      });
    }
  }

  for (const proj of CYBER_PROJECTS_15) {
    const score =
      scoreField(proj.title, tokens, 5.2) +
      scoreField(proj.problemStatement, tokens, 2.0);
    if (score > 0) {
      results.push({
        id: `cybproj:${proj.id}`,
        kind: 'case-study',
        title: `${proj.title} (Project)`,
        subtitle: `Cybersecurity project · ${proj.courseId}`,
        score,
        targetId: 'LES-114',
      });
    }
  }

  for (const cs of CYBER_CASE_STUDIES_20) {
    const score =
      scoreField(cs.title, tokens, 5.4) +
      scoreField(cs.securityWeakness, tokens, 2.2);
    if (score > 0) {
      results.push({
        id: `cybcs:${cs.id}`,
        kind: 'case-study',
        title: cs.title,
        subtitle: `${cs.sourceType === 'publicly_documented_incident' ? 'Public incident' : 'Educational simulation'} · ${cs.securityWeakness}`,
        score,
        targetId: 'LES-116',
      });
    }
  }

  for (const g of CYBER_GLOSSARY) {
    const score =
      scoreField(g.term, tokens, 5.8) +
      scoreField(g.definition, tokens, 2.0);
    if (score > 0) {
      results.push({
        id: `cybglossary:${g.term}`,
        kind: 'glossary',
        title: g.term,
        subtitle: `Security Glossary · ${g.definition}`,
        score,
        targetId: g.lessonRef,
      });
    }
  }

  for (const lab of SRE_LAB_SPECS) {
    const score =
      scoreField(lab.title, tokens, 5.8) +
      scoreField(lab.objective, tokens, 2.2) +
      scoreField(lab.courseId, tokens, 2.0);
    if (score > 0) {
      results.push({
        id: `srelab:${lab.id}`,
        kind: 'lab',
        title: `${lab.title} (SRE)`,
        subtitle: `SRE lab · ${lab.courseId} · ${lab.difficulty}`,
        score,
        targetId: 'capacity-tail-lab',
      });
    }
  }

  for (const proj of SRE_PROJECTS_15) {
    const score =
      scoreField(proj.title, tokens, 5.2) +
      scoreField(proj.problemStatement, tokens, 2.0);
    if (score > 0) {
      results.push({
        id: `sreproj:${proj.id}`,
        kind: 'case-study',
        title: `${proj.title} (SRE Project)`,
        subtitle: `SRE project · ${proj.courseId}`,
        score,
        targetId: 'LES-110',
      });
    }
  }

  for (const cs of SRE_CASE_STUDIES_20) {
    const score =
      scoreField(cs.title, tokens, 5.4) +
      scoreField(cs.rootCause, tokens, 2.0);
    if (score > 0) {
      results.push({
        id: `srecs:${cs.id}`,
        kind: 'case-study',
        title: cs.title,
        subtitle: `${cs.sourceType === 'publicly_documented_incident' ? 'Public incident' : 'Educational simulation'} · ${cs.rootCause}`,
        score,
        targetId: 'LES-110',
      });
    }
  }

  for (const g of SRE_GLOSSARY) {
    const score =
      scoreField(g.term, tokens, 5.8) +
      scoreField(g.definition, tokens, 2.0);
    if (score > 0) {
      results.push({
        id: `sreglossary:${g.term}`,
        kind: 'glossary',
        title: g.term,
        subtitle: `SRE Glossary · ${g.definition}`,
        score,
        targetId: g.lessonRef,
      });
    }
  }

  for (const lab of DE_LAB_SPECS) {
    const score = scoreField(lab.title, tokens, 5.8) + scoreField(lab.objective, tokens, 2.2);
    if (score > 0) {
      results.push({ id: `delab:${lab.id}`, kind: 'lab', title: `${lab.title} (Data)`, subtitle: `Data Engineering lab · ${lab.courseId}`, score, targetId: 'storage-sharding-lab' });
    }
  }

  for (const proj of DE_PROJECTS_15) {
    const score = scoreField(proj.title, tokens, 5.2) + scoreField(proj.problemStatement, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `deproj:${proj.id}`, kind: 'case-study', title: `${proj.title} (Data Project)`, subtitle: `Data project · ${proj.courseId}`, score, targetId: 'LES-122' });
    }
  }

  for (const cs of DE_CASE_STUDIES_20) {
    const score = scoreField(cs.title, tokens, 5.4) + scoreField(cs.problem, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `decs:${cs.id}`, kind: 'case-study', title: cs.title, subtitle: `${cs.sourceType === 'publicly_documented_architecture' ? 'Public architecture' : 'Simulation'} · ${cs.problem}`, score, targetId: 'LES-123' });
    }
  }

  for (const g of DE_GLOSSARY) {
    const score = scoreField(g.term, tokens, 5.8) + scoreField(g.definition, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `deglossary:${g.term}`, kind: 'glossary', title: g.term, subtitle: `Data Glossary · ${g.definition}`, score, targetId: g.lessonRef });
    }
  }

  for (const lab of SEARCH_IR_LAB_SPECS) {
    const score = scoreField(lab.title, tokens, 5.8) + scoreField(lab.objective, tokens, 2.2);
    if (score > 0) {
      results.push({ id: `sirlab:${lab.id}`, kind: 'lab', title: `${lab.title} (Search & Geo)`, subtitle: `Search & Geo lab · ${lab.courseId}`, score, targetId: 'storage-sharding-lab' });
    }
  }

  for (const proj of SEARCH_IR_PROJECTS_18) {
    const score = scoreField(proj.title, tokens, 5.2) + scoreField(proj.problemStatement, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `sirproj:${proj.id}`, kind: 'case-study', title: `${proj.title} (Search Project)`, subtitle: `Search & Geo project · ${proj.courseId}`, score, targetId: 'LES-124' });
    }
  }

  for (const cs of SEARCH_IR_CASE_STUDIES_20) {
    const score = scoreField(cs.title, tokens, 5.4) + scoreField(cs.problem, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `sircs:${cs.id}`, kind: 'case-study', title: cs.title, subtitle: `${cs.sourceType === 'publicly_documented_architecture' ? 'Public architecture' : 'Simulation'} · ${cs.problem}`, score, targetId: 'LES-124' });
    }
  }

  for (const g of SEARCH_IR_GLOSSARY) {
    const score = scoreField(g.term, tokens, 5.8) + scoreField(g.definition, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `sirglossary:${g.term}`, kind: 'glossary', title: g.term, subtitle: `Search & Geo Glossary · ${g.definition}`, score, targetId: g.lessonRef });
    }
  }

  for (const lab of AI_ML_LAB_SPECS) {
    const score = scoreField(lab.title, tokens, 5.8) + scoreField(lab.objective, tokens, 2.2);
    if (score > 0) {
      results.push({ id: `ailab:${lab.id}`, kind: 'lab', title: `${lab.title} (AI/ML)`, subtitle: `AI/ML lab · ${lab.courseId}`, score, targetId: 'capacity-tail-lab' });
    }
  }

  for (const proj of AI_PROJECTS_29) {
    const score = scoreField(proj.title, tokens, 5.2) + scoreField(proj.problemStatement, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `aiproj:${proj.id}`, kind: 'case-study', title: `${proj.title} (AI Project)`, subtitle: `AI/ML project · ${proj.courseId}`, score, targetId: 'LES-127' });
    }
  }

  for (const cs of AI_CASE_STUDIES_20) {
    const score = scoreField(cs.title, tokens, 5.4) + scoreField(cs.problem, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `aics:${cs.id}`, kind: 'case-study', title: cs.title, subtitle: `${cs.sourceType === 'publicly_documented_architecture' ? 'Public architecture' : 'Simulation'} · ${cs.problem}`, score, targetId: 'LES-128' });
    }
  }

  for (const g of AI_GLOSSARY_40) {
    const score = scoreField(g.term, tokens, 5.8) + scoreField(g.definition, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `aiglossary:${g.term}`, kind: 'glossary', title: g.term, subtitle: `AI/ML Glossary · ${g.definition}`, score, targetId: g.lessonRef });
    }
  }

  for (const lab of TESTING_LAB_SPECS) {
    const score = scoreField(lab.title, tokens, 5.8) + scoreField(lab.objective, tokens, 2.2);
    if (score > 0) {
      results.push({ id: `qalab:${lab.id}`, kind: 'lab', title: `${lab.title} (Testing)`, subtitle: `Testing & QE lab · ${lab.courseId}`, score, targetId: 'git-history-cicd' });
    }
  }

  for (const proj of TESTING_PROJECTS_27) {
    const score = scoreField(proj.title, tokens, 5.2) + scoreField(proj.problemStatement, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `qaproj:${proj.id}`, kind: 'case-study', title: `${proj.title} (QA Project)`, subtitle: `Testing & QE project · ${proj.courseId}`, score, targetId: 'LES-053' });
    }
  }

  for (const cs of TESTING_CASE_STUDIES_20) {
    const score = scoreField(cs.title, tokens, 5.4) + scoreField(cs.problem, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `qacs:${cs.id}`, kind: 'case-study', title: cs.title, subtitle: `${cs.sourceType === 'publicly_documented_practice' ? 'Public practice' : 'Simulation'} · ${cs.problem}`, score, targetId: 'LES-053' });
    }
  }

  for (const g of TESTING_GLOSSARY_45) {
    const score = scoreField(g.term, tokens, 5.8) + scoreField(g.definition, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `qaglossary:${g.term}`, kind: 'glossary', title: g.term, subtitle: `Testing Glossary · ${g.definition}`, score, targetId: g.lessonRef });
    }
  }

  for (const lab of EA_LAB_SPECS) {
    const score = scoreField(lab.title, tokens, 5.8) + scoreField(lab.objective, tokens, 2.2);
    if (score > 0) {
      results.push({ id: `ealab:${lab.id}`, kind: 'lab', title: `${lab.title} (Enterprise Arch)`, subtitle: `Enterprise Arch lab · ${lab.courseId}`, score, targetId: 'storage-sharding-lab' });
    }
  }

  for (const proj of EA_PROJECTS_20) {
    const score = scoreField(proj.title, tokens, 5.2) + scoreField(proj.problemStatement, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `eaproj:${proj.id}`, kind: 'case-study', title: `${proj.title} (EA Project)`, subtitle: `Enterprise Arch project · ${proj.courseId}`, score, targetId: 'writing-rfcs-and-adrs' });
    }
  }

  for (const cs of EA_CASE_STUDIES_25) {
    const score = scoreField(cs.title, tokens, 5.4) + scoreField(cs.businessContext, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `eacs:${cs.id}`, kind: 'case-study', title: cs.title, subtitle: `${cs.sourceType === 'publicly_documented_practice' ? 'Public practice' : 'Simulation'} · ${cs.chosenApproach}`, score, targetId: 'writing-rfcs-and-adrs' });
    }
  }

  for (const g of EA_GLOSSARY_42) {
    const score = scoreField(g.term, tokens, 5.8) + scoreField(g.definition, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `eaglossary:${g.term}`, kind: 'glossary', title: g.term, subtitle: `Enterprise Arch Glossary · ${g.definition}`, score, targetId: g.lessonRef });
    }
  }

  for (const lab of SD_LAB_SPECS) {
    const score = scoreField(lab.title, tokens, 5.8) + scoreField(lab.objective, tokens, 2.2);
    if (score > 0) {
      results.push({ id: `sdlab:${lab.id}`, kind: 'lab', title: `${lab.title} (System Design)`, subtitle: `System Design lab · ${lab.courseId}`, score, targetId: 'capacity-tail-lab' });
    }
  }

  for (const proj of SD_PROJECTS_20) {
    const score = scoreField(proj.title, tokens, 5.2) + scoreField(proj.problemStatement, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `sdproj:${proj.id}`, kind: 'case-study', title: `${proj.title} (SD Project)`, subtitle: `System Design project · ${proj.courseId}`, score, targetId: 'writing-rfcs-and-adrs' });
    }
  }

  for (const lld of SD_LLD_EXERCISES_25) {
    const score = scoreField(lld.title, tokens, 5.4) + scoreField(lld.requirements, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `sdlld:${lld.id}`, kind: 'case-study', title: `${lld.title} (LLD)`, subtitle: `Low-Level Design · ${lld.language}`, score, targetId: 'LES-053' });
    }
  }

  for (const calc of SD_CALCULATIONS_22) {
    const score = scoreField(calc.title, tokens, 5.5) + scoreField(calc.formula, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `sdcalc:${calc.id}`, kind: 'concept', title: `${calc.title} (Math)`, subtitle: `Calculation · ${calc.formula}`, score, targetId: 'capacity-estimation-basics' });
    }
  }

  for (const g of SD_GLOSSARY) {
    const score = scoreField(g.term, tokens, 5.8) + scoreField(g.detail, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `sdglossary:${g.term}`, kind: 'glossary', title: g.term, subtitle: `System Design Glossary · ${g.shortDef}`, score, targetId: g.lessonRef });
    }
  }

  for (const p of [...RWE_PROJECTS_PART1, ...RWE_PROJECTS_PART2]) {
    const score = scoreField(p.title, tokens, 5.6) + scoreField(`${p.domain} ${p.stack.join(' ')} ${p.overview}`, tokens, 2.2);
    if (score > 0) {
      results.push({ id: `rweproj:${p.id}`, kind: 'case-study', title: `${p.title} (Capstone)`, subtitle: `Real-World Project · ${p.difficulty}`, score, targetId: p.pairedCoreLessons[0] ?? 'writing-rfcs-and-adrs' });
    }
  }

  for (const lab of RWE_IMPLEMENTATION_LABS_24) {
    const score = scoreField(lab.title, tokens, 5.2) + scoreField(lab.objective, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `rwelab:${lab.id}`, kind: 'lab', title: `${lab.title} (Impl Lab)`, subtitle: `Implementation Lab · ${lab.skill}`, score, targetId: 'writing-rfcs-and-adrs' });
    }
  }

  for (const sc of RWE_SCENARIOS_12) {
    const score = scoreField(sc.title, tokens, 5.2) + scoreField(sc.startingState, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `rwesc:${sc.id}`, kind: 'case-study', title: `${sc.title} (Scenario)`, subtitle: `Engineering Scenario · ${sc.domains.join(', ')}`, score, targetId: 'writing-rfcs-and-adrs' });
    }
  }

  for (const cp of CODING_PROBLEMS_60) {
    const score = scoreField(cp.title, tokens, 5.5) + scoreField(`${cp.topic} ${cp.pattern}`, tokens, 2.5);
    if (score > 0) {
      results.push({ id: `cp:${cp.id}`, kind: 'interview', title: `${cp.title} (${cp.difficulty})`, subtitle: `Coding Interview · ${cp.pattern}`, score, targetId: cp.id });
    }
  }

  for (const role of ROLE_PREP_PATHS_20) {
    const score = scoreField(role.title, tokens, 4.8) + scoreField(role.coreSkills.join(' '), tokens, 2.0);
    if (score > 0) {
      results.push({ id: `role:${role.number}`, kind: 'concept', title: `${role.title} Prep Path`, subtitle: `Career Role · ${role.coreSkills.join(', ')}`, score, targetId: 'writing-rfcs-and-adrs' });
    }
  }

  for (const c of PROFESSIONAL_COURSES_18) {
    const score = scoreField(c.title, tokens, 5.2) + scoreField(`${c.domain} ${c.modules.join(' ')}`, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `elc:${c.id}`, kind: 'concept', title: c.title, subtitle: `Engineering Leadership · ${c.domain}`, score, targetId: c.pairedLesson });
    }
  }

  for (const lab of LEADERSHIP_LABS_30) {
    const score = scoreField(lab.title, tokens, 5.0) + scoreField(`${lab.category} ${lab.scenario}`, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `ellab:${lab.id}`, kind: 'lab', title: lab.title, subtitle: `Leadership Lab · ${lab.category}`, score, targetId: 'writing-rfcs-and-adrs' });
    }
  }

  for (const sp of SPECIALIZATIONS_20) {
    const score = scoreField(sp.title, tokens, 5.4) + scoreField(`${sp.category} ${sp.topics.join(' ')}`, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `sp:${sp.id}`, kind: 'concept', title: sp.title, subtitle: `Specialization · ${sp.category}`, score, targetId: 'writing-rfcs-and-adrs' });
    }
  }

  for (const et of EMERGING_TECH_25) {
    const score = scoreField(et.name, tokens, 5.5) + scoreField(`${et.maturity} ${et.howItWorks}`, tokens, 2.0);
    if (score > 0) {
      results.push({ id: `et:${et.id}`, kind: 'concept', title: `${et.name} (${et.maturity})`, subtitle: `Emerging Tech · ${et.whyItExists}`, score, targetId: 'writing-rfcs-and-adrs' });
    }
  }

  const publishedStructured = new Set(STRUCTURED_LESSON_IDS);
  const visible = results.filter((item) => {
    if (/^LES-\d{3}$/.test(item.targetId) && !publishedStructured.has(item.targetId)) return false;
    return true;
  });

  const deduped: SearchResult[] = [];
  const seen = new Set<string>();
  for (const item of visible.sort((a, b) => b.score - a.score)) {
    const key = `${item.kind}:${item.targetId}:${item.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }
  return deduped.slice(0, limit);
}
