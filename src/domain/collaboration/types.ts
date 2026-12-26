export type PlatformRole = 'member' | 'community_moderator' | 'administrator';
export type GroupRole = 'owner' | 'moderator' | 'member';
export type TeamRole = 'owner' | 'lead' | 'developer' | 'reviewer' | 'contributor';
export type AccountStatus = 'active' | 'restricted' | 'suspended';

export interface CollaborationActor {
  userId: string;
  roles: PlatformRole[];
  status: AccountStatus;
}

export interface LearnerProfile {
  userId: string;
  displayName: string;
  username: string;
  bio: string;
  technicalInterests: string[];
  skillsDeveloping: string[];
  collaborationInterests: string[];
  visibility: 'private' | 'public';
  showPortfolio: boolean;
  showAchievements: boolean;
}

export interface PublicLearnerProfile {
  userId: string;
  displayName: string;
  username: string;
  bio: string;
  technicalInterests: string[];
  skillsDeveloping: string[];
  collaborationInterests: string[];
  showPortfolio: boolean;
  showAchievements: boolean;
}

export interface LearningGroup {
  id: string;
  slug: string;
  title: string;
  description: string;
  visibility: 'public' | 'private';
  membershipVisibility: 'public' | 'members';
  ownerId: string;
  lessonIds: string[];
  projectIds: string[];
  objectives: string[];
}

export interface GroupMembership {
  groupId: string;
  userId: string;
  role: GroupRole;
}

export interface Discussion {
  id: string;
  authorId: string;
  groupId: string | null;
  lessonId: string | null;
  projectId: string | null;
  category: string;
  title: string;
  body: string;
  status: 'open' | 'locked' | 'removed';
  helpfulReplyId: string | null;
}

export interface DiscussionReply {
  id: string;
  discussionId: string;
  authorId: string;
  body: string;
  status: 'visible' | 'removed';
}

export interface ProjectTeam {
  id: string;
  projectId: string;
  title: string;
  objectives: string;
  ownerId: string;
}

export interface TeamMembership {
  teamId: string;
  userId: string;
  role: TeamRole;
}

export interface TeamInvitation {
  id: string;
  teamId: string;
  inviteeId: string;
  invitedBy: string;
  status: 'pending' | 'accepted' | 'declined' | 'revoked';
  expiresAt: string;
}

export interface TeamTask {
  id: string;
  teamId: string;
  title: string;
  assigneeId: string | null;
  milestone: string | null;
  status: 'todo' | 'doing' | 'done';
}

export interface ProjectSubmission {
  id: string;
  teamId: string | null;
  authorId: string;
  projectId: string;
  kind: 'project' | 'architecture' | 'api_spec' | 'explanation' | 'code_review' | 'decision_record';
  body: string;
}

export interface PeerReview {
  id: string;
  submissionId: string;
  reviewerId: string;
  strengths: string;
  issues: string;
  suggestions: string;
  assessment: string;
  status: 'draft' | 'submitted' | 'released';
}

export interface CollaborationNotification {
  id: string;
  userId: string;
  kind: 'invitation' | 'review_request' | 'discussion_reply' | 'review_feedback' | 'milestone' | 'moderation';
  body: string;
  readAt: string | null;
}

export interface ContentReport {
  id: string;
  reporterId: string;
  targetKind: 'discussion' | 'reply' | 'profile' | 'review' | 'knowledge';
  targetId: string;
  reason: string;
  status: 'open' | 'actioned' | 'dismissed';
}

export interface ModerationAction {
  id: string;
  actorId: string;
  reportId: string | null;
  action: 'remove' | 'lock' | 'restrict' | 'suspend' | 'dismiss';
  targetKind: string;
  targetId: string;
  note: string;
}

export interface LocalCollaborationProgress {
  activityAnswers: Record<string, string>;
  reviewNotes: Record<string, string>;
  lessonNotes: Record<string, string>;
  personalPlans: Record<string, string>;
  completedActivityIds: string[];
}

export const COLLABORATION_BACKEND_STATUS = {
  liveAuth: false,
  liveDatabase: false,
  liveMultiUser: false,
  reason:
    'Accounts and a shared database are not configured. Local study notes stay in this browser. They are not a community.',
} as const;
