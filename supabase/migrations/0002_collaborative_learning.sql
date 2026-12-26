-- Step 35: Collaborative learning schema (PostgreSQL / Supabase compatible)
-- This migration is unapplied until a live database and auth provider are provisioned.
-- Do not treat this file as evidence that multi-user collaboration is running.

ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS username TEXT CHECK (username IS NULL OR username ~ '^[a-z0-9_]{3,32}$'),
  ADD COLUMN IF NOT EXISTS bio TEXT CHECK (bio IS NULL OR char_length(bio) <= 280),
  ADD COLUMN IF NOT EXISTS technical_interests TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS skills_developing TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS collaboration_interests TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS show_portfolio BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS show_achievements BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS uq_user_profiles_username
  ON public.user_profiles (username)
  WHERE username IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.platform_roles (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('member', 'community_moderator', 'administrator')),
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role)
);

CREATE TABLE IF NOT EXISTS public.learning_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]{3,64}$'),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 80),
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 20 AND 2000),
  visibility TEXT NOT NULL CHECK (visibility IN ('public', 'private')),
  membership_visibility TEXT NOT NULL DEFAULT 'members' CHECK (membership_visibility IN ('public', 'members')),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.group_memberships (
  group_id UUID NOT NULL REFERENCES public.learning_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'moderator', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (group_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  group_id UUID REFERENCES public.learning_groups(id) ON DELETE CASCADE,
  lesson_id TEXT CHECK (lesson_id IS NULL OR lesson_id ~ '^LES-[0-9]{3}$'),
  project_id TEXT CHECK (project_id IS NULL OR project_id ~ '^stu-[a-z0-9-]+$'),
  category TEXT NOT NULL CHECK (category IN (
    'concept', 'code_example', 'implementation', 'mistake', 'alternative', 'further_reading',
    'architecture', 'debugging', 'resource', 'project'
  )),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 8 AND 140),
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 20 AND 8000),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'locked', 'removed')),
  helpful_reply_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.discussion_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id UUID NOT NULL REFERENCES public.discussions(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 8 AND 8000),
  status TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'removed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.project_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id TEXT NOT NULL CHECK (project_id ~ '^stu-[a-z0-9-]+$'),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 80),
  objectives TEXT NOT NULL CHECK (char_length(objectives) BETWEEN 12 AND 2000),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.team_memberships (
  team_id UUID NOT NULL REFERENCES public.project_teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'lead', 'developer', 'reviewer', 'contributor')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (team_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.team_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.project_teams(id) ON DELETE CASCADE,
  invitee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  invited_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'revoked')),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_team_invitation_pending UNIQUE (team_id, invitee_id, status)
);

CREATE TABLE IF NOT EXISTS public.team_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.project_teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 140),
  assignee_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  milestone TEXT CHECK (milestone IS NULL OR char_length(milestone) <= 80),
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.project_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES public.project_teams(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('project', 'architecture', 'api_spec', 'explanation', 'code_review', 'decision_record')),
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 20 AND 12000),
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'team')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.peer_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES public.project_submissions(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  strengths TEXT NOT NULL CHECK (char_length(strengths) BETWEEN 12 AND 2000),
  issues TEXT NOT NULL CHECK (char_length(issues) BETWEEN 12 AND 2000),
  suggestions TEXT NOT NULL CHECK (char_length(suggestions) BETWEEN 12 AND 2000),
  assessment TEXT NOT NULL CHECK (char_length(assessment) BETWEEN 12 AND 2000),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'released')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_peer_review_submission_reviewer UNIQUE (submission_id, reviewer_id)
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('invitation', 'review_request', 'discussion_reply', 'review_feedback', 'milestone', 'moderation')),
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 8 AND 280),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  invitations BOOLEAN NOT NULL DEFAULT TRUE,
  review_requests BOOLEAN NOT NULL DEFAULT TRUE,
  discussion_replies BOOLEAN NOT NULL DEFAULT TRUE,
  review_feedback BOOLEAN NOT NULL DEFAULT TRUE,
  milestones BOOLEAN NOT NULL DEFAULT TRUE,
  moderation BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.content_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_kind TEXT NOT NULL CHECK (target_kind IN ('discussion', 'reply', 'profile', 'review', 'knowledge')),
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (char_length(reason) BETWEEN 8 AND 500),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'actioned', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.moderation_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  report_id UUID REFERENCES public.content_reports(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (action IN ('remove', 'lock', 'restrict', 'suspend', 'dismiss')),
  target_kind TEXT NOT NULL,
  target_id TEXT NOT NULL,
  note TEXT NOT NULL CHECK (char_length(note) BETWEEN 8 AND 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_blocks (
  blocker_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (blocker_id, blocked_id),
  CONSTRAINT chk_no_self_block CHECK (blocker_id <> blocked_id)
);

CREATE INDEX IF NOT EXISTS idx_discussions_lesson ON public.discussions (lesson_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_discussions_group ON public.discussions (group_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.content_reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_team_memberships_user ON public.team_memberships (user_id);

ALTER TABLE public.platform_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussion_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peer_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_blocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY platform_roles_self ON public.platform_roles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY learning_groups_visible ON public.learning_groups
  FOR SELECT USING (
    visibility = 'public'
    OR owner_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.group_memberships m
      WHERE m.group_id = id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY group_memberships_visible ON public.group_memberships
  FOR SELECT USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.group_memberships m
      WHERE m.group_id = group_memberships.group_id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY discussions_visible ON public.discussions
  FOR SELECT USING (
    status <> 'removed'
    AND (
      group_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.learning_groups g
        WHERE g.id = group_id AND (
          g.visibility = 'public'
          OR EXISTS (
            SELECT 1 FROM public.group_memberships m
            WHERE m.group_id = g.id AND m.user_id = auth.uid()
          )
        )
      )
    )
  );

CREATE POLICY discussion_replies_visible ON public.discussion_replies
  FOR SELECT USING (
    status = 'visible'
    AND EXISTS (
      SELECT 1 FROM public.discussions d
      WHERE d.id = discussion_id AND d.status <> 'removed'
    )
  );

CREATE POLICY project_teams_member ON public.project_teams
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.team_memberships m
      WHERE m.team_id = id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY team_memberships_member ON public.team_memberships
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.team_memberships m
      WHERE m.team_id = team_memberships.team_id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY team_invitations_party ON public.team_invitations
  FOR SELECT USING (invitee_id = auth.uid() OR invited_by = auth.uid());

CREATE POLICY team_tasks_member ON public.team_tasks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.team_memberships m
      WHERE m.team_id = team_tasks.team_id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY submissions_owner_or_team ON public.project_submissions
  FOR SELECT USING (
    author_id = auth.uid()
    OR (
      team_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.team_memberships m
        WHERE m.team_id = project_submissions.team_id AND m.user_id = auth.uid()
      )
    )
  );

CREATE POLICY peer_reviews_parties ON public.peer_reviews
  FOR SELECT USING (
    reviewer_id = auth.uid()
    OR (
      status = 'released'
      AND EXISTS (
        SELECT 1 FROM public.project_submissions s
        WHERE s.id = submission_id AND s.author_id = auth.uid()
      )
    )
  );

CREATE POLICY notifications_self ON public.notifications
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY notification_preferences_self ON public.notification_preferences
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY content_reports_insert_self ON public.content_reports
  FOR INSERT WITH CHECK (reporter_id = auth.uid());

CREATE POLICY content_reports_moderator ON public.content_reports
  FOR SELECT USING (
    reporter_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.platform_roles r
      WHERE r.user_id = auth.uid() AND r.role IN ('community_moderator', 'administrator')
    )
  );

CREATE POLICY moderation_actions_moderator ON public.moderation_actions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.platform_roles r
      WHERE r.user_id = auth.uid() AND r.role IN ('community_moderator', 'administrator')
    )
  );

CREATE POLICY user_blocks_self ON public.user_blocks
  FOR ALL USING (auth.uid() = blocker_id) WITH CHECK (auth.uid() = blocker_id);

-- Public profile reads are limited to visibility = public and never include email,
-- because email lives in auth.users, not user_profiles.
CREATE POLICY user_profiles_public_read ON public.user_profiles
  FOR SELECT USING (visibility = 'public' OR auth.uid() = user_id);
