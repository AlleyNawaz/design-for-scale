import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DeveloperPortalView } from '@/components/developers/developer-portal-view';
import { createPlatformRuntime } from '@/platform/runtime';
import { platformFetch } from '@/platform/router';

const OPERATOR = 'journey-operator';

describe('Step 37 developer platform journeys', () => {
  it('Journey A: public catalog, pagination, schema, and no private data', async () => {
    const rt = createPlatformRuntime({ mode: 'test', bootstrapSecret: OPERATOR });
    const curriculum = await platformFetch(rt, '/api/v1/curriculum');
    const lesson = await platformFetch(rt, '/api/v1/lessons/LES-001');
    const page = await platformFetch(rt, '/api/v1/topics?page=2&pageSize=10');
    expect(curriculum.status).toBe(200);
    expect(lesson.status).toBe(200);
    expect((page.json as { pagination: { page: number; pageSize: number } }).pagination).toMatchObject({
      page: 2,
      pageSize: 10,
    });
    const blob = JSON.stringify([curriculum.json, lesson.json, page.json]);
    expect(blob).not.toMatch(/dfs-learning-v2|dfs-knowledge-v1|dfs-collaboration-v1|quizScores/);
  });

  it('Journey B: scoped token, denied write, revoke, then fail', async () => {
    const rt = createPlatformRuntime({ mode: 'test', bootstrapSecret: OPERATOR });
    const boot = await platformFetch(rt, '/api/v1/local/bootstrap', {
      method: 'POST',
      operatorSecret: OPERATOR,
      body: { userId: 'learner-a', displayName: 'Learner A' },
    });
    const secret = (boot.json as { data: { secret: string } }).data.secret;
    const created = await platformFetch(rt, '/api/v1/me/tokens', {
      method: 'POST',
      token: secret,
      body: { name: 'reader', scopes: ['notes:read', 'profile:read'] },
    });
    const reader = created.json as { data: { secret: string; token: { id: string } } };
    expect((await platformFetch(rt, '/api/v1/me/notes', { token: reader.data.secret })).status).toBe(200);
    expect(
      (
        await platformFetch(rt, '/api/v1/me/notes', {
          method: 'POST',
          token: reader.data.secret,
          body: { title: 'Blocked', body: 'No write scope' },
        })
      ).status,
    ).toBe(403);
    expect(
      (await platformFetch(rt, `/api/v1/me/tokens/${reader.data.token.id}`, { method: 'DELETE', token: secret })).status,
    ).toBe(200);
    expect((await platformFetch(rt, '/api/v1/me/notes', { token: reader.data.secret })).status).toBe(401);
  });

  it('Journey D: developer portal documents endpoints, auth, and sandbox labeling', async () => {
    const user = userEvent.setup();
    render(<DeveloperPortalView />);
    expect(screen.getByRole('heading', { name: 'Developer platform' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'API reference' }));
    expect(screen.getByText('/api/v1/lessons/{id}')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Authentication' }));
    expect(screen.getByText(/Authorization: Bearer/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulated sandbox response/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Integrations' }));
    expect(screen.getByRole('button', { name: 'Connect GitHub' })).toBeDisabled();
  });

  it('Journey E: GitHub account connection stays unavailable without OAuth', async () => {
    render(<DeveloperPortalView />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Integrations' }));
    expect(screen.getByText('Not connected')).toBeInTheDocument();
    expect(screen.getByText(/GitHub OAuth is not configured/i)).toBeInTheDocument();
  });

  it('Journey F: invalid input and cross-user access fail safely', async () => {
    const rt = createPlatformRuntime({ mode: 'test', bootstrapSecret: OPERATOR });
    const alice = await platformFetch(rt, '/api/v1/local/bootstrap', {
      method: 'POST',
      operatorSecret: OPERATOR,
      body: { userId: 'learner-a', displayName: 'Learner A' },
    });
    const bob = await platformFetch(rt, '/api/v1/local/bootstrap', {
      method: 'POST',
      operatorSecret: OPERATOR,
      body: { userId: 'learner-b', displayName: 'Learner B' },
    });
    const aliceSecret = (alice.json as { data: { secret: string } }).data.secret;
    const bobSecret = (bob.json as { data: { secret: string } }).data.secret;
    const note = await platformFetch(rt, '/api/v1/me/notes', {
      method: 'POST',
      token: aliceSecret,
      body: { title: 'Private', body: 'Alice only' },
    });
    const noteId = (note.json as { data: { id: string } }).data.id;
    expect((await platformFetch(rt, `/api/v1/me/notes/${noteId}`, { token: bobSecret })).status).toBe(404);
    expect(
      (
        await platformFetch(rt, '/api/v1/me/notes', {
          method: 'POST',
          token: aliceSecret,
          body: { title: '', body: '' },
        })
      ).status,
    ).toBe(400);
    const error = await platformFetch(rt, '/api/v1/me', { token: 'nope' });
    expect(JSON.stringify(error.json)).not.toMatch(/stack|dfs_pat_/i);
  });
});
