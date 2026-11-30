/*
 * SPDX-FileCopyrightText: 2026 Coffey Labs LLC
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { Field, FormField, Schema } from '@/types/schema';

const jmapGet = vi.fn();
vi.mock('@/services/jmap/client', () => ({
  getAccountId: () => 'a',
  jmapGet: (...args: unknown[]) => jmapGet(...args),
}));

const { FieldWidget } = await import('./FieldWidget');

const schema = {
  objects: {},
  schemas: {},
  fields: {},
  forms: {},
  lists: {},
  enums: {},
  dashboards: [],
  layouts: [],
} as unknown as Schema;
const field = { description: '', type: { type: 'blobId' }, update: 'mutable' } as unknown as Field;
const formField = { name: 'contents' } as unknown as FormField;

let host: HTMLDivElement;
let root: Root;
const onChange = vi.fn();

async function render() {
  await act(async () =>
    root.render(
      <FieldWidget
        field={field}
        formField={formField}
        value="blob1"
        onChange={onChange}
        readOnly={false}
        schema={schema}
        sieveScriptName="filter"
      />,
    ),
  );
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  jmapGet.mockReset();
  onChange.mockReset();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe('a blob field, such as a Sieve script', () => {
  it('shows the content it loaded', async () => {
    jmapGet.mockResolvedValue([['Blob/get', { list: [{ id: 'blob1', 'data:asText': 'keep;' }] }, '0']]);
    await render();
    expect(host.querySelector('textarea')?.value).toBe('keep;');
  });

  it('offers no editor, only a retry, when the content fails to load', async () => {
    jmapGet.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await render();
    expect(host.querySelector('textarea')).toBeNull();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain("Couldn't load the content");

    jmapGet.mockResolvedValueOnce([['Blob/get', { list: [{ id: 'blob1', 'data:asText': 'keep;' }] }, '0']]);
    const retry = [...host.querySelectorAll('button')].find((b) => b.textContent === 'Try again')!;
    await act(async () => retry.click());
    expect(host.querySelector('textarea')?.value).toBe('keep;');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('treats a method error the same way', async () => {
    jmapGet.mockResolvedValue([['error', { type: 'forbidden' }, '0']]);
    await render();
    expect(host.querySelector('textarea')).toBeNull();
    expect(host.querySelector('[role="alert"]')).not.toBeNull();
  });
});
