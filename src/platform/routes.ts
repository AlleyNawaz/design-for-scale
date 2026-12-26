export interface DocumentedRoute {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  auth: 'none' | 'bearer' | 'operator';
  scopes: string[];
  summary: string;
}

export const DOCUMENTED_ROUTES: DocumentedRoute[] = [
  { method: 'GET', path: '/api/v1/health', auth: 'none', scopes: [], summary: 'Local API health' },
  { method: 'GET', path: '/api/v1/openapi.json', auth: 'none', scopes: [], summary: 'OpenAPI document' },
  { method: 'GET', path: '/api/v1/curriculum', auth: 'none', scopes: [], summary: 'Published curriculum overview' },
  { method: 'GET', path: '/api/v1/lessons', auth: 'none', scopes: [], summary: 'List published lessons' },
  { method: 'GET', path: '/api/v1/lessons/{id}', auth: 'none', scopes: [], summary: 'Get a published lesson' },
  { method: 'GET', path: '/api/v1/paths', auth: 'none', scopes: [], summary: 'List learning paths' },
  { method: 'GET', path: '/api/v1/paths/{id}', auth: 'none', scopes: [], summary: 'Get a learning path' },
  { method: 'GET', path: '/api/v1/topics', auth: 'none', scopes: [], summary: 'List roadmap topics' },
  { method: 'GET', path: '/api/v1/cases', auth: 'none', scopes: [], summary: 'List published case studies' },
  { method: 'GET', path: '/api/v1/cases/{id}', auth: 'none', scopes: [], summary: 'Get a published case study' },
  { method: 'GET', path: '/api/v1/projects', auth: 'none', scopes: [], summary: 'List published studio projects' },
  { method: 'GET', path: '/api/v1/projects/{id}', auth: 'none', scopes: [], summary: 'Get a published studio project' },
  { method: 'GET', path: '/api/v1/glossary', auth: 'none', scopes: [], summary: 'List curriculum glossary terms' },
  {
    method: 'GET',
    path: '/api/v1/github/repositories/{owner}/{name}',
    auth: 'none',
    scopes: [],
    summary: 'Look up public GitHub repository metadata',
  },
  { method: 'GET', path: '/api/v1/integrations', auth: 'none', scopes: [], summary: 'List integration connection state' },
  { method: 'POST', path: '/api/v1/local/bootstrap', auth: 'operator', scopes: [], summary: 'Create a local test user and token' },
  { method: 'GET', path: '/api/v1/me', auth: 'bearer', scopes: ['profile:read'], summary: 'Get the token owner profile' },
  { method: 'GET', path: '/api/v1/me/progress', auth: 'bearer', scopes: ['progress:read'], summary: 'List local platform progress' },
  { method: 'POST', path: '/api/v1/me/progress', auth: 'bearer', scopes: ['progress:read'], summary: 'Write local platform progress' },
  { method: 'GET', path: '/api/v1/me/notes', auth: 'bearer', scopes: ['notes:read'], summary: 'List local platform notes' },
  { method: 'POST', path: '/api/v1/me/notes', auth: 'bearer', scopes: ['notes:write'], summary: 'Create a local platform note' },
  { method: 'GET', path: '/api/v1/me/notes/{id}', auth: 'bearer', scopes: ['notes:read'], summary: 'Get a local platform note' },
  { method: 'PATCH', path: '/api/v1/me/notes/{id}', auth: 'bearer', scopes: ['notes:write'], summary: 'Update a local platform note' },
  { method: 'DELETE', path: '/api/v1/me/notes/{id}', auth: 'bearer', scopes: ['notes:write'], summary: 'Delete a local platform note' },
  { method: 'GET', path: '/api/v1/me/bookmarks', auth: 'bearer', scopes: ['bookmarks:read'], summary: 'List local platform bookmarks' },
  { method: 'POST', path: '/api/v1/me/bookmarks', auth: 'bearer', scopes: ['bookmarks:write'], summary: 'Create a local platform bookmark' },
  { method: 'DELETE', path: '/api/v1/me/bookmarks/{id}', auth: 'bearer', scopes: ['bookmarks:write'], summary: 'Delete a local platform bookmark' },
  { method: 'GET', path: '/api/v1/me/tokens', auth: 'bearer', scopes: ['profile:read'], summary: 'List personal access tokens' },
  { method: 'POST', path: '/api/v1/me/tokens', auth: 'bearer', scopes: ['profile:read'], summary: 'Create a personal access token' },
  { method: 'DELETE', path: '/api/v1/me/tokens/{id}', auth: 'bearer', scopes: ['profile:read'], summary: 'Revoke a personal access token' },
  { method: 'GET', path: '/api/v1/me/webhooks', auth: 'bearer', scopes: ['webhooks:manage'], summary: 'List webhook endpoints' },
  { method: 'POST', path: '/api/v1/me/webhooks', auth: 'bearer', scopes: ['webhooks:manage'], summary: 'Register a webhook endpoint' },
  { method: 'DELETE', path: '/api/v1/me/webhooks/{id}', auth: 'bearer', scopes: ['webhooks:manage'], summary: 'Delete a webhook endpoint' },
  { method: 'POST', path: '/api/v1/me/webhooks/{id}/rotate', auth: 'bearer', scopes: ['webhooks:manage'], summary: 'Rotate a webhook signing secret' },
  { method: 'GET', path: '/api/v1/me/webhooks/{id}/deliveries', auth: 'bearer', scopes: ['webhooks:manage'], summary: 'List webhook deliveries' },
  { method: 'POST', path: '/api/v1/me/project-submissions', auth: 'bearer', scopes: ['projects:read'], summary: 'Create a local project submission event' },
  { method: 'POST', path: '/api/v1/me/assessments', auth: 'bearer', scopes: ['progress:read'], summary: 'Record a local assessment completion event' },
  { method: 'GET', path: '/api/v1/operator/metrics', auth: 'operator', scopes: [], summary: 'Local operator metrics' },
];
