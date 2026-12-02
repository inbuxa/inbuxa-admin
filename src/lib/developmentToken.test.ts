/*
 * SPDX-FileCopyrightText: 2026 Coffey Labs LLC
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { afterEach, describe, expect, it, vi } from 'vitest';

async function load() {
  vi.resetModules();
  return (await import('./developmentToken')).developmentToken;
}

describe('developmentToken', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('is read by a development build', async () => {
    vi.stubEnv('DEV', true);
    vi.stubEnv('VITE_ACCESS_TOKEN', 'dev-access');
    vi.stubEnv('VITE_REFRESH_TOKEN', 'dev-refresh');
    expect(await load()).toEqual({ accessToken: 'dev-access', refreshToken: 'dev-refresh', expiresIn: 86400 });
  });

  it('is ignored outside a development build', async () => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('VITE_ACCESS_TOKEN', 'leaked-access');
    vi.stubEnv('VITE_REFRESH_TOKEN', 'leaked-refresh');
    expect(await load()).toBeNull();
  });

  it('is absent when no token is set', async () => {
    vi.stubEnv('DEV', true);
    vi.stubEnv('VITE_ACCESS_TOKEN', '');
    expect(await load()).toBeNull();
  });
});
