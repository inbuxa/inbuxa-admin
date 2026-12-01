/*
 * SPDX-FileCopyrightText: 2026 Coffey Labs LLC
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { expect, it, vi } from 'vitest';

const jmapSet = vi.fn();
vi.mock('@/services/jmap/client', () => ({
  getAccountId: () => 'admin',
  jmapSet: (...args: unknown[]) => jmapSet(...args),
}));

const { deleteWithUndo } = await import('./undoableDelete');
const { flushPendingDeletes } = await import('@/lib/pendingDeletes');
const { useAuthStore } = await import('@/stores/authStore');

it('sends a select-all of 50,000 ids in batches without freezing the tab', async () => {
  useAuthStore.setState({ maxObjectsInSet: 500 });
  // The server confirms every id but one.
  jmapSet.mockImplementation(async (objectName: string, _account: string, { destroy }: { destroy: string[] }) => [
    [`${objectName}/set`, { destroyed: destroy.filter((id) => id !== 'id49999') }],
  ]);
  const ids = Array.from({ length: 50_000 }, (_, i) => `id${i}`);
  const scheduled = deleteWithUndo({ objectName: 'x:QueuedMessage', ids, what: '50000 messages' });
  const start = performance.now();
  await flushPendingDeletes();
  // Scanning the growing destroyed list for every id took over a second here.
  expect(performance.now() - start).toBeLessThan(500);
  const result = await scheduled.settled;
  expect(jmapSet).toHaveBeenCalledTimes(100);
  expect(result?.destroyed).toHaveLength(49_999);
  expect(Object.keys(result?.errors ?? {})).toEqual(['id49999']);
  expect(result?.errors.id49999.type).toBe('notConfirmed');
});
