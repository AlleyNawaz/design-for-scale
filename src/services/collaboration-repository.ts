import {
  canModerateGroup,
  canReadDiscussion,
  canReadGroup,
  canReadProfile,
  canReadReview,
  canReadSubmission,
  canReadTeam,
  isAdministrator,
  isModerator,
  publicProfileView,
  requireActor,
} from '@/domain/collaboration/authz';
import type {
  CollaborationActor,
  CollaborationNotification,
  ContentReport,
  Discussion,
  DiscussionReply,
  GroupMembership,
  LearnerProfile,
  LearningGroup,
  ModerationAction,
  PeerReview,
  ProjectSubmission,
  ProjectTeam,
  PublicLearnerProfile,
  TeamInvitation,
  TeamMembership,
  TeamTask,
} from '@/domain/collaboration/types';

function requireText(value: string, min: number, max: number, label: string): string {
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) {
    throw new Error(`${label} must be between ${min} and ${max} characters.`);
  }
  if (/<script/i.test(trimmed) || /javascript:/i.test(trimmed)) {
    throw new Error(`${label} contains a blocked pattern.`);
  }
  return trimmed;
}

/**
 * Isolated in-memory collaboration repository.
 * Used only for authorization tests. The SPA does not present this as a live community.
 */
export class IsolatedMemoryCollaborationRepository {
  actors = new Map<string, CollaborationActor>();
  profiles = new Map<string, LearnerProfile>();
  groups = new Map<string, LearningGroup>();
  groupMemberships: GroupMembership[] = [];
  discussions = new Map<string, Discussion>();
  replies = new Map<string, DiscussionReply>();
  teams = new Map<string, ProjectTeam>();
  teamMemberships: TeamMembership[] = [];
  invitations = new Map<string, TeamInvitation>();
  tasks = new Map<string, TeamTask>();
  submissions = new Map<string, ProjectSubmission>();
  reviews = new Map<string, PeerReview>();
  notifications: CollaborationNotification[] = [];
  reports = new Map<string, ContentReport>();
  moderationActions: ModerationAction[] = [];
  private seq = 1;
  private lastDiscussionByAuthor = new Map<string, string>();

  private nextId(prefix: string): string {
    const id = `${prefix}-${this.seq}`;
    this.seq += 1;
    return id;
  }

  registerActor(actor: CollaborationActor, profile: LearnerProfile): void {
    this.actors.set(actor.userId, actor);
    this.profiles.set(profile.userId, profile);
  }

  private actor(userId: string): CollaborationActor {
    return requireActor(this.actors.get(userId));
  }

  private notify(
    userId: string,
    kind: CollaborationNotification['kind'],
    body: string,
  ): void {
    this.notifications.push({
      id: this.nextId('ntf'),
      userId,
      kind,
      body,
      readAt: null,
    });
  }

  getPublicProfile(actorUserId: string | null, targetUserId: string): PublicLearnerProfile {
    const profile = this.profiles.get(targetUserId);
    if (!profile) throw new Error('Profile not found.');
    const actor = actorUserId ? this.actors.get(actorUserId) ?? null : null;
    if (!canReadProfile(actor, profile)) throw new Error('Forbidden: profile is private.');
    return publicProfileView(profile);
  }

  updateOwnProfile(actorUserId: string, patch: Partial<LearnerProfile>): LearnerProfile {
    const actor = this.actor(actorUserId);
    const current = this.profiles.get(actor.userId);
    if (!current) throw new Error('Profile not found.');
    const next: LearnerProfile = {
      ...current,
      ...patch,
      userId: current.userId,
      displayName: requireText(patch.displayName ?? current.displayName, 1, 80, 'Display name'),
      username: requireText(patch.username ?? current.username, 3, 32, 'Username'),
      bio: (patch.bio ?? current.bio).trim().slice(0, 280),
    };
    this.profiles.set(actor.userId, next);
    return next;
  }

  createGroup(
    actorUserId: string,
    input: Omit<LearningGroup, 'id' | 'ownerId'>,
  ): LearningGroup {
    const actor = this.actor(actorUserId);
    if (actor.status === 'restricted') throw new Error('Forbidden: restricted accounts cannot create groups.');
    const group: LearningGroup = {
      ...input,
      id: this.nextId('grp'),
      ownerId: actor.userId,
      title: requireText(input.title, 3, 80, 'Group title'),
      description: requireText(input.description, 20, 2000, 'Group description'),
    };
    this.groups.set(group.id, group);
    this.groupMemberships.push({ groupId: group.id, userId: actor.userId, role: 'owner' });
    return group;
  }

  listVisibleGroups(actorUserId: string | null): LearningGroup[] {
    const actor = actorUserId ? this.actors.get(actorUserId) ?? null : null;
    return [...this.groups.values()].filter((group) => canReadGroup(actor, group, this.groupMemberships));
  }

  joinGroup(actorUserId: string, groupId: string): GroupMembership {
    const actor = this.actor(actorUserId);
    const group = this.groups.get(groupId);
    if (!group) throw new Error('Group not found.');
    if (group.visibility === 'private') throw new Error('Forbidden: private groups require an invitation.');
    const existing = this.groupMemberships.find((item) => item.groupId === groupId && item.userId === actor.userId);
    if (existing) return existing;
    const membership: GroupMembership = { groupId, userId: actor.userId, role: 'member' };
    this.groupMemberships.push(membership);
    return membership;
  }

  listGroupMembers(actorUserId: string | null, groupId: string): GroupMembership[] {
    const group = this.groups.get(groupId);
    if (!group) throw new Error('Group not found.');
    const actor = actorUserId ? this.actors.get(actorUserId) ?? null : null;
    if (!canReadGroup(actor, group, this.groupMemberships)) throw new Error('Forbidden: group is private.');
    const isMember = Boolean(
      actor && this.groupMemberships.some((item) => item.groupId === groupId && item.userId === actor.userId),
    );
    if (group.membershipVisibility === 'members' && !isMember && !(actor && isModerator(actor))) {
      throw new Error('Forbidden: membership list is limited to members.');
    }
    return this.groupMemberships.filter((item) => item.groupId === groupId);
  }

  createDiscussion(
    actorUserId: string,
    input: Omit<Discussion, 'id' | 'authorId' | 'status' | 'helpfulReplyId'>,
  ): Discussion {
    const actor = this.actor(actorUserId);
    if (actor.status === 'restricted') throw new Error('Forbidden: restricted accounts cannot post.');
    if (input.groupId) {
      const group = this.groups.get(input.groupId);
      if (!group || !canReadGroup(actor, group, this.groupMemberships)) {
        throw new Error('Forbidden: group discussion is not available.');
      }
      const member = this.groupMemberships.some((item) => item.groupId === input.groupId && item.userId === actor.userId);
      if (!member) throw new Error('Forbidden: join the group before posting.');
    }
    const title = requireText(input.title, 8, 140, 'Discussion title');
    const body = requireText(input.body, 20, 8000, 'Discussion body');
    const fingerprint = `${title}\n${body}`;
    if (this.lastDiscussionByAuthor.get(actor.userId) === fingerprint) {
      throw new Error('Duplicate discussion rejected.');
    }
    const discussion: Discussion = {
      ...input,
      id: this.nextId('dsc'),
      authorId: actor.userId,
      title,
      body,
      status: 'open',
      helpfulReplyId: null,
    };
    this.discussions.set(discussion.id, discussion);
    this.lastDiscussionByAuthor.set(actor.userId, fingerprint);
    return discussion;
  }

  replyToDiscussion(actorUserId: string, discussionId: string, body: string): DiscussionReply {
    const actor = this.actor(actorUserId);
    const discussion = this.discussions.get(discussionId);
    if (!discussion) throw new Error('Discussion not found.');
    const group = discussion.groupId ? this.groups.get(discussion.groupId) ?? null : null;
    if (!canReadDiscussion(actor, discussion, group, this.groupMemberships)) {
      throw new Error('Forbidden: discussion is not available.');
    }
    if (discussion.status !== 'open') throw new Error('Discussion is locked.');
    const reply: DiscussionReply = {
      id: this.nextId('rpl'),
      discussionId,
      authorId: actor.userId,
      body: requireText(body, 8, 8000, 'Reply'),
      status: 'visible',
    };
    this.replies.set(reply.id, reply);
    if (discussion.authorId !== actor.userId) {
      this.notify(discussion.authorId, 'discussion_reply', `A reply was added to ${discussion.title}.`);
    }
    return reply;
  }

  getDiscussion(actorUserId: string | null, discussionId: string): Discussion {
    const discussion = this.discussions.get(discussionId);
    if (!discussion) throw new Error('Discussion not found.');
    const actor = actorUserId ? this.actors.get(actorUserId) ?? null : null;
    const group = discussion.groupId ? this.groups.get(discussion.groupId) ?? null : null;
    if (!canReadDiscussion(actor, discussion, group, this.groupMemberships)) {
      throw new Error('Forbidden: discussion is not available.');
    }
    return discussion;
  }

  markHelpfulReply(actorUserId: string, discussionId: string, replyId: string): Discussion {
    const actor = this.actor(actorUserId);
    const discussion = this.discussions.get(discussionId);
    if (!discussion) throw new Error('Discussion not found.');
    if (discussion.authorId !== actor.userId) throw new Error('Forbidden: only the author can mark a helpful reply.');
    const reply = this.replies.get(replyId);
    if (!reply || reply.discussionId !== discussionId) throw new Error('Reply not found.');
    const next = { ...discussion, helpfulReplyId: replyId };
    this.discussions.set(discussionId, next);
    return next;
  }

  createTeam(actorUserId: string, projectId: string, title: string, objectives: string): ProjectTeam {
    const actor = this.actor(actorUserId);
    if (!/^stu-[a-z0-9-]+$/.test(projectId)) throw new Error('Team projects must reuse a studio project id.');
    const team: ProjectTeam = {
      id: this.nextId('team'),
      projectId,
      title: requireText(title, 3, 80, 'Team title'),
      objectives: requireText(objectives, 12, 2000, 'Team objectives'),
      ownerId: actor.userId,
    };
    this.teams.set(team.id, team);
    this.teamMemberships.push({ teamId: team.id, userId: actor.userId, role: 'owner' });
    return team;
  }

  inviteToTeam(actorUserId: string, teamId: string, inviteeId: string): TeamInvitation {
    const actor = this.actor(actorUserId);
    const team = this.teams.get(teamId);
    if (!team) throw new Error('Team not found.');
    if (!canReadTeam(actor, team, this.teamMemberships)) throw new Error('Forbidden: team is private.');
    const membership = this.teamMemberships.find((item) => item.teamId === teamId && item.userId === actor.userId);
    if (!membership || (membership.role !== 'owner' && membership.role !== 'lead')) {
      throw new Error('Forbidden: only the owner or lead can invite.');
    }
    if (!this.actors.has(inviteeId)) throw new Error('Invitee not found.');
    const invitation: TeamInvitation = {
      id: this.nextId('inv'),
      teamId,
      inviteeId,
      invitedBy: actor.userId,
      status: 'pending',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };
    this.invitations.set(invitation.id, invitation);
    this.notify(inviteeId, 'invitation', `You were invited to ${team.title}.`);
    return invitation;
  }

  acceptInvitation(actorUserId: string, invitationId: string): TeamMembership {
    const actor = this.actor(actorUserId);
    const invitation = this.invitations.get(invitationId);
    if (!invitation || invitation.inviteeId !== actor.userId) throw new Error('Forbidden: invitation is not available.');
    if (invitation.status !== 'pending') throw new Error('Invitation is no longer pending.');
    if (Date.parse(invitation.expiresAt) < Date.now()) throw new Error('Invitation expired.');
    invitation.status = 'accepted';
    const existing = this.teamMemberships.find((item) => item.teamId === invitation.teamId && item.userId === actor.userId);
    if (existing) return existing;
    const membership: TeamMembership = { teamId: invitation.teamId, userId: actor.userId, role: 'developer' };
    this.teamMemberships.push(membership);
    return membership;
  }

  getTeam(actorUserId: string | null, teamId: string): ProjectTeam {
    const team = this.teams.get(teamId);
    if (!team) throw new Error('Team not found.');
    const actor = actorUserId ? this.actors.get(actorUserId) ?? null : null;
    if (!canReadTeam(actor, team, this.teamMemberships)) throw new Error('Forbidden: team workspace is private.');
    return team;
  }

  addTask(actorUserId: string, teamId: string, title: string, assigneeId: string | null, milestone: string | null): TeamTask {
    const actor = this.actor(actorUserId);
    this.getTeam(actor.userId, teamId);
    const task: TeamTask = {
      id: this.nextId('tsk'),
      teamId,
      title: requireText(title, 3, 140, 'Task title'),
      assigneeId,
      milestone,
      status: 'todo',
    };
    this.tasks.set(task.id, task);
    if (milestone) {
      for (const member of this.teamMemberships.filter((item) => item.teamId === teamId && item.userId !== actor.userId)) {
        this.notify(member.userId, 'milestone', `Milestone ${milestone} was updated.`);
      }
    }
    return task;
  }

  submitWork(
    actorUserId: string,
    input: Omit<ProjectSubmission, 'id' | 'authorId'>,
  ): ProjectSubmission {
    const actor = this.actor(actorUserId);
    if (input.teamId) this.getTeam(actor.userId, input.teamId);
    const submission: ProjectSubmission = {
      ...input,
      id: this.nextId('sub'),
      authorId: actor.userId,
      body: requireText(input.body, 20, 12000, 'Submission'),
    };
    this.submissions.set(submission.id, submission);
    return submission;
  }

  assignReview(actorUserId: string, submissionId: string, reviewerId: string): void {
    const actor = this.actor(actorUserId);
    const submission = this.submissions.get(submissionId);
    if (!submission) throw new Error('Submission not found.');
    if (submission.authorId !== actor.userId && !isModerator(actor)) {
      throw new Error('Forbidden: only the submitter can request a review.');
    }
    if (reviewerId === submission.authorId) throw new Error('A submitter cannot review their own work.');
    if (!this.actors.has(reviewerId)) throw new Error('Reviewer not found.');
    if (submission.teamId) {
      const reviewerOnTeam = this.teamMemberships.some(
        (item) => item.teamId === submission.teamId && item.userId === reviewerId,
      );
      if (!reviewerOnTeam) throw new Error('Forbidden: reviewer must be on the team.');
    }
    this.notify(reviewerId, 'review_request', 'A review was requested.');
  }

  submitReview(
    actorUserId: string,
    submissionId: string,
    input: Pick<PeerReview, 'strengths' | 'issues' | 'suggestions' | 'assessment'>,
  ): PeerReview {
    const actor = this.actor(actorUserId);
    const submission = this.submissions.get(submissionId);
    if (!submission) throw new Error('Submission not found.');
    if (submission.authorId === actor.userId) throw new Error('A submitter cannot review their own work.');
    if (!canReadSubmission(actor, submission, this.teamMemberships) && submission.teamId) {
      throw new Error('Forbidden: submission is private.');
    }
    const review: PeerReview = {
      id: this.nextId('rev'),
      submissionId,
      reviewerId: actor.userId,
      strengths: requireText(input.strengths, 12, 2000, 'Strengths'),
      issues: requireText(input.issues, 12, 2000, 'Issues'),
      suggestions: requireText(input.suggestions, 12, 2000, 'Suggestions'),
      assessment: requireText(input.assessment, 12, 2000, 'Assessment'),
      status: 'submitted',
    };
    this.reviews.set(review.id, review);
    return review;
  }

  releaseReview(actorUserId: string, reviewId: string): PeerReview {
    const actor = this.actor(actorUserId);
    const review = this.reviews.get(reviewId);
    if (!review) throw new Error('Review not found.');
    if (review.reviewerId !== actor.userId && !isModerator(actor)) {
      throw new Error('Forbidden: only the reviewer can release feedback.');
    }
    const next = { ...review, status: 'released' as const };
    this.reviews.set(reviewId, next);
    const submission = this.submissions.get(review.submissionId);
    if (submission) this.notify(submission.authorId, 'review_feedback', 'Review feedback is available.');
    return next;
  }

  getReview(actorUserId: string | null, reviewId: string): PeerReview {
    const review = this.reviews.get(reviewId);
    if (!review) throw new Error('Review not found.');
    const submission = this.submissions.get(review.submissionId);
    if (!submission) throw new Error('Submission not found.');
    const actor = actorUserId ? this.actors.get(actorUserId) ?? null : null;
    if (!canReadReview(actor, review, submission)) throw new Error('Forbidden: review is private.');
    return review;
  }

  listNotifications(actorUserId: string): CollaborationNotification[] {
    const actor = this.actor(actorUserId);
    return this.notifications.filter((item) => item.userId === actor.userId);
  }

  reportContent(
    actorUserId: string,
    targetKind: ContentReport['targetKind'],
    targetId: string,
    reason: string,
  ): ContentReport {
    const actor = this.actor(actorUserId);
    const report: ContentReport = {
      id: this.nextId('rpt'),
      reporterId: actor.userId,
      targetKind,
      targetId,
      reason: requireText(reason, 8, 500, 'Report reason'),
      status: 'open',
    };
    this.reports.set(report.id, report);
    return report;
  }

  listReports(actorUserId: string): ContentReport[] {
    const actor = this.actor(actorUserId);
    if (!isModerator(actor)) throw new Error('Forbidden: moderation records are restricted.');
    return [...this.reports.values()];
  }

  moderateReport(
    actorUserId: string,
    reportId: string,
    action: ModerationAction['action'],
    note: string,
  ): ModerationAction {
    const actor = this.actor(actorUserId);
    if (!isModerator(actor)) throw new Error('Forbidden: moderation records are restricted.');
    const report = this.reports.get(reportId);
    if (!report) throw new Error('Report not found.');
    if (action === 'suspend' && !isAdministrator(actor)) {
      throw new Error('Forbidden: only an administrator can suspend an account.');
    }
    if (action === 'lock' && report.targetKind === 'discussion') {
      const discussion = this.discussions.get(report.targetId);
      if (discussion) this.discussions.set(discussion.id, { ...discussion, status: 'locked' });
    }
    if (action === 'remove' && report.targetKind === 'discussion') {
      const discussion = this.discussions.get(report.targetId);
      if (discussion) this.discussions.set(discussion.id, { ...discussion, status: 'removed' });
    }
    if (action === 'suspend') {
      const target = this.actors.get(report.targetId);
      if (target) this.actors.set(target.userId, { ...target, status: 'suspended' });
    }
    report.status = action === 'dismiss' ? 'dismissed' : 'actioned';
    const record: ModerationAction = {
      id: this.nextId('mod'),
      actorId: actor.userId,
      reportId,
      action,
      targetKind: report.targetKind,
      targetId: report.targetId,
      note: requireText(note, 8, 500, 'Moderation note'),
    };
    this.moderationActions.push(record);
    this.notify(report.reporterId, 'moderation', 'A moderator reviewed your report.');
    return record;
  }

  lockDiscussion(actorUserId: string, discussionId: string): Discussion {
    const actor = this.actor(actorUserId);
    const discussion = this.discussions.get(discussionId);
    if (!discussion) throw new Error('Discussion not found.');
    const group = discussion.groupId ? this.groups.get(discussion.groupId) ?? null : null;
    const allowed = group
      ? canModerateGroup(actor, group, this.groupMemberships)
      : isModerator(actor);
    if (!allowed) throw new Error('Forbidden: moderation records are restricted.');
    const next = { ...discussion, status: 'locked' as const };
    this.discussions.set(discussionId, next);
    return next;
  }

  search(actorUserId: string | null, query: string): Array<{ kind: string; id: string; title: string }> {
    const actor = actorUserId ? this.actors.get(actorUserId) ?? null : null;
    const tokens = query.trim().toLowerCase();
    if (tokens.length < 2) return [];
    const results: Array<{ kind: string; id: string; title: string }> = [];
    for (const group of this.listVisibleGroups(actorUserId)) {
      if (`${group.title} ${group.description}`.toLowerCase().includes(tokens)) {
        results.push({ kind: 'group', id: group.id, title: group.title });
      }
    }
    for (const discussion of this.discussions.values()) {
      const group = discussion.groupId ? this.groups.get(discussion.groupId) ?? null : null;
      if (!canReadDiscussion(actor, discussion, group, this.groupMemberships)) continue;
      if (`${discussion.title} ${discussion.body}`.toLowerCase().includes(tokens)) {
        results.push({ kind: 'discussion', id: discussion.id, title: discussion.title });
      }
    }
    for (const team of this.teams.values()) {
      if (!canReadTeam(actor, team, this.teamMemberships)) continue;
      if (`${team.title} ${team.objectives}`.toLowerCase().includes(tokens)) {
        results.push({ kind: 'team', id: team.id, title: team.title });
      }
    }
    return results;
  }
}
