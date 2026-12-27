export const MOBILE_CHALLENGES = [
  {
    id: 'offline-notes',
    title: 'Design an offline-first notes app',
    requirements: ['Save locally first.', 'Queue pending edits.', 'Sync on reconnect.', 'Detect a conflicting edit.'],
    evaluation: ['The UI does not wait for the server.', 'A retry uses an operation id.', 'The design stays a client model unless a real backend is named.'],
  },
  {
    id: 'token-storage',
    title: 'Store a mobile session safely',
    requirements: ['Keep the refresh token out of preferences.', 'Refresh without logging secrets.', 'Clear the session on logout.'],
    evaluation: ['Keychain or Keystore is named.', 'Logs omit tokens.', 'The server still authorizes the request.'],
  },
  {
    id: 'release-halt',
    title: 'Recover from a bad mobile release',
    requirements: ['Stage the rollout.', 'Watch crashes.', 'Halt and ship a hotfix.'],
    evaluation: ['Build and publish stay distinct.', 'Users already on the bad build are named.', 'No store upload is claimed without evidence.'],
  },
] as const;
