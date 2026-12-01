/*
 * SPDX-FileCopyrightText: 2026 Coffey Labs LLC
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllEnvs();
});

/** Renders the protected page with no session, under a build mode and token. */
async function renderWith(dev: boolean, token: string) {
  vi.stubEnv('DEV', dev);
  vi.stubEnv('VITE_ACCESS_TOKEN', token);
  vi.resetModules();
  const { ProtectedRoute } = await import('./ProtectedRoute');
  act(() =>
    root.render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <p>console</p>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<p>sign in</p>} />
        </Routes>
      </MemoryRouter>,
    ),
  );
  return host.textContent;
}

describe('ProtectedRoute', () => {
  it('lets a development build in with its development token', async () => {
    expect(await renderWith(true, 'dev-token')).toBe('console');
  });

  it('ignores a development token outside a development build', async () => {
    expect(await renderWith(false, 'leaked-token')).toBe('sign in');
  });

  it('sends anyone without a session or token to sign in', async () => {
    expect(await renderWith(true, '')).toBe('sign in');
  });
});
