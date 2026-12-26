import type {
  CollaborationActor,
  Discussion,
  GroupMembership,
  LearningGroup,
  LearnerProfile,
  PeerReview,
  ProjectSubmission,
  ProjectTeam,
  TeamMembership,
} from './types';

export function requireActor(actor: CollaborationActor | null | undefined): CollaborationActor {
  if (!actor?.userId) throw new Error('Authentication required.');
  if (actor.status === 'suspended') throw new Error('Forbidden: account suspended.');
  return actor;
}

export function isModerator(actor: CollaborationActor): boolean {
  return actor.roles.includes('community_moderator') || actor.roles.includes('administrator');
}

export function isAdministrator(actor: CollaborationActor): boolean {
  return actor.roles.includes('administrator');
}

export function canReadProfile(actor: CollaborationActor | null, profile: LearnerProfile): boolean {
  if (profile.visibility === 'public') return true;
  return Boolean(actor && actor.userId === profile.userId);
}

export function publicProfileView(profile: LearnerProfile) {
  return {
    userId: profile.userId,
    displayName: profile.displayName,
    username: profile.username,
    bio: profile.bio,
    technicalInterests: profile.technicalInterests,
    skillsDeveloping: profile.skillsDeveloping,
    collaborationInterests: profile.collaborationInterests,
    showPortfolio: profile.showPortfolio,
    showAchievements: profile.showAchievements,
  };
}

export function canReadGroup(
  actor: CollaborationActor | null,
  group: LearningGroup,
  memberships: GroupMembership[],
): boolean {
  if (group.visibility === 'public') return true;
  if (!actor) return false;
  if (isModerator(actor) || group.ownerId === actor.userId) return true;
  return memberships.some((item) => item.groupId === group.id && item.userId === actor.userId);
}

export function groupRole(
  actor: CollaborationActor,
  group: LearningGroup,
  memberships: GroupMembership[],
): GroupMembership['role'] | null {
  if (group.ownerId === actor.userId) return 'owner';
  return memberships.find((item) => item.groupId === group.id && item.userId === actor.userId)?.role ?? null;
}

export function canModerateGroup(
  actor: CollaborationActor,
  group: LearningGroup,
  memberships: GroupMembership[],
): boolean {
  if (isModerator(actor)) return true;
  const role = groupRole(actor, group, memberships);
  return role === 'owner' || role === 'moderator';
}

export function canReadDiscussion(
  actor: CollaborationActor | null,
  discussion: Discussion,
  group: LearningGroup | null,
  memberships: GroupMembership[],
): boolean {
  if (discussion.status === 'removed' && !(actor && isModerator(actor))) return false;
  if (!discussion.groupId) return discussion.status !== 'removed' || Boolean(actor && isModerator(actor));
  if (!group) return false;
  return canReadGroup(actor, group, memberships);
}

export function canReadTeam(
  actor: CollaborationActor | null,
  team: ProjectTeam,
  memberships: TeamMembership[],
): boolean {
  if (!actor) return false;
  if (isModerator(actor) || team.ownerId === actor.userId) return true;
  return memberships.some((item) => item.teamId === team.id && item.userId === actor.userId);
}

export function canReadSubmission(
  actor: CollaborationActor | null,
  submission: ProjectSubmission,
  teamMemberships: TeamMembership[],
): boolean {
  if (!actor) return false;
  if (isModerator(actor) || submission.authorId === actor.userId) return true;
  if (!submission.teamId) return false;
  return teamMemberships.some((item) => item.teamId === submission.teamId && item.userId === actor.userId);
}

export function canReadReview(
  actor: CollaborationActor | null,
  review: PeerReview,
  submission: ProjectSubmission,
): boolean {
  if (!actor) return false;
  if (isModerator(actor) || review.reviewerId === actor.userId) return true;
  return review.status === 'released' && submission.authorId === actor.userId;
}

export function assertNoPrivateLeak(payload: unknown): void {
  const text = JSON.stringify(payload);
  if (/"email"\s*:/.test(text) || /@example\.com/.test(text)) {
    throw new Error('Private account fields must not appear in public payloads.');
  }
}
