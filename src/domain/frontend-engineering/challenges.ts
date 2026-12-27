export const FRONTEND_CHALLENGES = [
  {
    id: 'layout-thrash',
    title: 'Stop layout thrashing in a dashboard table',
    requirements: ['Read layout once.', 'Write styles in a later batch.', 'Avoid measuring after each write.'],
    evaluation: ['The answer names forced synchronous layout.', 'The laboratory result is labeled educational.', 'No Lighthouse score is invented.'],
  },
  {
    id: 'token-storage',
    title: 'Keep a browser session token out of localStorage',
    requirements: ['Name an HttpOnly cookie or a safer session design.', 'Reject XSS as a reason to store a long-lived token in localStorage.', 'Keep server authorization.'],
    evaluation: ['Frontend validation is not treated as a security boundary.', 'The scenario stays a controlled teaching example.'],
  },
  {
    id: 'accessible-dialog',
    title: 'Make a custom dialog keyboard usable',
    requirements: ['Move focus into the dialog.', 'Trap Tab while it is open.', 'Restore focus on close.', 'Prefer a native dialog when it fits.'],
    evaluation: ['Accessible name and Escape are named.', 'ARIA is used only where native HTML is not enough.'],
  },
] as const;
