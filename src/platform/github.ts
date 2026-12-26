import { ApiError } from './errors';

const OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
const REPO_RE = /^[A-Za-z0-9._-]{1,100}$/;

export interface GithubRepoMetadata {
  fullName: string;
  description: string | null;
  htmlUrl: string;
  defaultBranch: string | null;
  updatedAt: string | null;
  private: boolean;
  source: 'github_public_api';
  verifiedImplementation: false;
}

export function parseGithubRepo(owner: string, name: string): { owner: string; name: string } {
  if (!OWNER_RE.test(owner) || !REPO_RE.test(name) || name === '.' || name === '..') {
    throw new ApiError(400, 'validation_error', 'Request validation failed.', [
      { field: 'repository', message: 'Use a GitHub owner and repository name.' },
    ]);
  }
  return { owner, name };
}

export async function fetchPublicGithubRepo(
  owner: string,
  name: string,
  fetchImpl: typeof fetch = fetch,
): Promise<GithubRepoMetadata> {
  const parsed = parseGithubRepo(owner, name);
  const response = await fetchImpl(`https://api.github.com/repos/${parsed.owner}/${parsed.name}`, {
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'design-for-scale-local-api',
    },
  });
  if (response.status === 404) {
    throw new ApiError(404, 'not_found', 'Public repository metadata was not found.');
  }
  if (!response.ok) {
    throw new ApiError(502, 'upstream_unavailable', 'GitHub metadata lookup failed.');
  }
  const payload = (await response.json()) as Record<string, unknown>;
  if (payload.private === true) {
    throw new ApiError(404, 'not_found', 'Public repository metadata was not found.');
  }
  return {
    fullName: String(payload.full_name ?? `${parsed.owner}/${parsed.name}`),
    description: typeof payload.description === 'string' ? payload.description : null,
    htmlUrl: String(payload.html_url ?? `https://github.com/${parsed.owner}/${parsed.name}`),
    defaultBranch: typeof payload.default_branch === 'string' ? payload.default_branch : null,
    updatedAt: typeof payload.updated_at === 'string' ? payload.updated_at : null,
    private: false,
    source: 'github_public_api',
    verifiedImplementation: false,
  };
}

export const GITHUB_INTEGRATION_STATE = {
  provider: 'github',
  accountLinking: 'unavailable',
  reason: 'GitHub OAuth is not configured. No client ID or secret is present.',
  requestedScopes: [] as string[],
  publicMetadataLookup: true,
  clonesRepositories: false,
  modifiesRepositories: false,
} as const;
