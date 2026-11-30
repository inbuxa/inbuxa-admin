/*
 * SPDX-FileCopyrightText: 2026 Coffey Labs LLC
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

const apiFetch = vi.fn();
vi.mock('@/services/api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/api')>()),
  apiFetch: (...args: unknown[]) => apiFetch(...args),
}));

const { testDirectory } = await import('./directoryTest');
const { ApiError } = await import('@/services/api');

beforeEach(() => apiFetch.mockReset());

describe('testDirectory', () => {
  // apiFetch throws an ApiError for a status that isn't ok, as the real one does
  it("shows the server's reason from its problem details", async () => {
    apiFetch.mockRejectedValueOnce(
      new ApiError(400, 'Bad Request', { title: 'Bad request', detail: 'No such directory.' }),
    );
    await expect(testDirectory('d1', '')).rejects.toThrow('No such directory.');
  });

  it('falls back to the title, then the status', async () => {
    apiFetch.mockRejectedValueOnce(new ApiError(400, 'Bad Request', { title: 'Bad request' }));
    await expect(testDirectory('d1', '')).rejects.toThrow('Bad request');
    apiFetch.mockRejectedValueOnce(new ApiError(502, 'Bad Gateway', null));
    await expect(testDirectory('d1', '')).rejects.toThrow('The test failed (502).');
  });

  it('returns the answer when the directory opened', async () => {
    apiFetch.mockResolvedValue(Response.json({ opened: true }));
    expect(await testDirectory('d1', '')).toEqual({ opened: true });
  });
});
