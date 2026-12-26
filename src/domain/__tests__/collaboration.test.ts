import { describe, expect, it } from 'vitest';
import { validateCollaborationCatalog } from '@/domain/collaboration/validate';
import { searchPlatform } from '@/domain/search';
import { IsolatedMemoryCollaborationRepository } from '@/services/collaboration-repository';
import type { CollaborationActor, LearnerProfile } from '@/domain/collaboration/types';

function profile(userId: string, visibility: 'private' | 'public' = 'private'): LearnerProfile {
  return {
    userId,
    displayName: userId,
    username: userId.replace(/-/g, '_'),
    bio: 'Studying backend systems.',
    technicalInterests: ['databases'],
    skillsDeveloping: ['sql'],
    collaborationInterests: ['review'],
    visibility,
    showPortfolio: false,
    showAchievements: false,
  };
}

function actor(userId: string, roles: CollaborationActor['roles'] = ['member']): CollaborationActor {
  return { userId, roles, status: 'active' };
}

function seededRepo() {
  const repo = new IsolatedMemoryCollaborationRepository();
  repo.registerActor(actor('admin-1', ['administrator']), profile('admin-1', 'public'));
  repo.registerActor(actor('mod-1', ['community_moderator']), profile('mod-1'));
  repo.registerActor(actor('learner-a'), profile('learner-a', 'public'));
  repo.registerActor(actor('learner-b'), profile('learner-b'));
  repo.registerActor(actor('learner-c'), profile('learner-c'));
  return repo;
}

describe('collaboration catalog and search', () => {
  it('validates official collaboration catalogs against published lessons and studio projects', () => {
    expect(validateCollaborationCatalog()).toEqual([]);
  });

  it('indexes official collaboration notes and does not invent community posts', () => {
    const hits = searchPlatform('actionable review', 20);
    expect(hits.some((hit) => hit.kind === 'collaboration')).toBe(true);
    expect(hits.every((hit) => hit.kind !== 'collaboration' || hit.subtitle.includes('official'))).toBe(true);
  });
});

describe('isolated collaboration authorization', () => {
  it('Journey A: a learner can join a public group and membership persists', () => {
    const repo = seededRepo();
    const group = repo.createGroup('admin-1', {
      slug: 'database-engineering',
      title: 'Database Engineering',
      description: 'Study transactions, indexes, and operational database choices together.',
      visibility: 'public',
      membershipVisibility: 'members',
      lessonIds: ['LES-055'],
      projectIds: ['stu-task-store'],
      objectives: ['Explain isolation.', 'Review a schema change.'],
    });
    const membership = repo.joinGroup('learner-a', group.id);
    expect(membership.role).toBe('member');
    expect(repo.listGroupMembers('learner-a', group.id).some((item) => item.userId === 'learner-a')).toBe(true);
    expect(() => repo.listGroupMembers('learner-b', group.id)).toThrow(/membership list/i);
  });

  it('Journey B: a lesson discussion reply notifies the author and stays readable', () => {
    const repo = seededRepo();
    const discussion = repo.createDiscussion('learner-a', {
      groupId: null,
      lessonId: 'LES-052',
      projectId: null,
      category: 'concept',
      title: 'When does git pull fast-forward?',
      body: 'I want to confirm when pull refuses to create a merge commit by default.',
    });
    repo.replyToDiscussion('learner-b', discussion.id, 'Current Git refuses a non-fast-forward pull unless merge or rebase is requested.');
    expect(repo.listNotifications('learner-a').some((item) => item.kind === 'discussion_reply')).toBe(true);
    expect(repo.getDiscussion('learner-c', discussion.id).title).toMatch(/git pull/i);
  });

  it('Journey C: a reviewer records feedback and the submitter can read it after release', () => {
    const repo = seededRepo();
    const team = repo.createTeam('learner-a', 'stu-url-shortener', 'Shortener team', 'Ship a URL shortener with tests and a rollback note.');
    const invitation = repo.inviteToTeam('learner-a', team.id, 'learner-b');
    repo.acceptInvitation('learner-b', invitation.id);
    const submission = repo.submitWork('learner-a', {
      teamId: team.id,
      projectId: 'stu-url-shortener',
      kind: 'project',
      body: 'The shortener stores codes in memory and documents the collision check.',
    });
    repo.assignReview('learner-a', submission.id, 'learner-b');
    const review = repo.submitReview('learner-b', submission.id, {
      strengths: 'The collision check is named and tested.',
      issues: 'The write path does not document concurrent inserts.',
      suggestions: 'Add an idempotency key for create retries.',
      assessment: 'The submission is close and needs the concurrency note.',
    });
    expect(() => repo.getReview('learner-a', review.id)).toThrow(/private/i);
    repo.releaseReview('learner-b', review.id);
    expect(repo.getReview('learner-a', review.id).status).toBe('released');
    expect(repo.listNotifications('learner-a').some((item) => item.kind === 'review_feedback')).toBe(true);
  });

  it('Journey D: a team reuses a studio project and keeps tasks private', () => {
    const repo = seededRepo();
    const team = repo.createTeam('learner-a', 'stu-job-processor', 'Job team', 'Process jobs with retries and a dead letter path.');
    const invitation = repo.inviteToTeam('learner-a', team.id, 'learner-b');
    repo.acceptInvitation('learner-b', invitation.id);
    repo.addTask('learner-a', team.id, 'Define the retry contract', 'learner-b', 'Milestone 1');
    const submission = repo.submitWork('learner-b', {
      teamId: team.id,
      projectId: 'stu-job-processor',
      kind: 'architecture',
      body: 'Workers ack only after the job result is stored.',
    });
    expect(submission.projectId).toBe('stu-job-processor');
    expect(() => repo.getTeam('learner-c', team.id)).toThrow(/private/i);
  });

  it('Journey E: a moderator actions a report and ordinary learners cannot list reports', () => {
    const repo = seededRepo();
    const discussion = repo.createDiscussion('learner-a', {
      groupId: null,
      lessonId: 'LES-114',
      projectId: null,
      category: 'concept',
      title: 'Unsafe credential sharing example',
      body: 'This post is a fixture for moderation and should be locked after review.',
    });
    const report = repo.reportContent('learner-b', 'discussion', discussion.id, 'This post asks people to share credentials.');
    expect(() => repo.listReports('learner-a')).toThrow(/restricted/i);
    const action = repo.moderateReport('mod-1', report.id, 'lock', 'Locked after a credential-sharing report.');
    expect(action.action).toBe('lock');
    expect(repo.getDiscussion('learner-b', discussion.id).status).toBe('locked');
    expect(repo.listReports('mod-1')).toHaveLength(1);
  });

  it('Journey F: private teams and profiles stay hidden from unauthorized actors and search', () => {
    const repo = seededRepo();
    const team = repo.createTeam('learner-a', 'stu-auth-service', 'Auth team', 'Keep session rotation notes inside the team.');
    expect(() => repo.getTeam(null, team.id)).toThrow(/private/i);
    expect(() => repo.getTeam('learner-c', team.id)).toThrow(/private/i);
    expect(repo.search('learner-c', 'session rotation')).toEqual([]);
    expect(() => repo.getPublicProfile('learner-c', 'learner-b')).toThrow(/private/i);
    const publicProfile = repo.getPublicProfile(null, 'learner-a');
    expect(publicProfile).not.toHaveProperty('email');
    expect(JSON.stringify(publicProfile)).not.toMatch(/email/i);
  });

  it('rejects suspended actors, duplicate discussions, and administrator-only suspension', () => {
    const repo = seededRepo();
    repo.createDiscussion('learner-a', {
      groupId: null,
      lessonId: null,
      projectId: null,
      category: 'architecture',
      title: 'Cache stampede ownership',
      body: 'Who owns the singleflight lock when two services share a cache key?',
    });
    expect(() =>
      repo.createDiscussion('learner-a', {
        groupId: null,
        lessonId: null,
        projectId: null,
        category: 'architecture',
        title: 'Cache stampede ownership',
        body: 'Who owns the singleflight lock when two services share a cache key?',
      }),
    ).toThrow(/Duplicate/i);

    const report = repo.reportContent('learner-b', 'profile', 'learner-a', 'Possible impersonation of another learner.');
    expect(() => repo.moderateReport('mod-1', report.id, 'suspend', 'Suspend after impersonation review.')).toThrow(/administrator/i);
    repo.actors.set('learner-c', { userId: 'learner-c', roles: ['member'], status: 'suspended' });
    expect(() => repo.joinGroup('learner-c', 'missing')).toThrow(/suspended/i);
  });
});
