/*
 * SPDX-FileCopyrightText: 2026 Coffey Labs LLC
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import '@/i18n';
import { EventPicker } from './EventPicker';

const variants = [
  { name: 'http.request-url', label: 'HTTP request URL' },
  { name: 'http.request-body', label: 'HTTP request body' },
  { name: 'http.response-body', label: 'HTTP response body' },
];

let host: HTMLDivElement;
let root: Root;
const onChange = vi.fn();

async function render(items: string[], readOnly = false) {
  await act(async () =>
    root.render(<EventPicker variants={variants} items={items} onChange={onChange} readOnly={readOnly} />),
  );
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  onChange.mockReset();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

// inbuxa: the server sends HTTP bodies to no output (they carry passwords and
// tokens): they aren't offered, and a setting that names them says so
describe('EventPicker', () => {
  it('offers no event the server never sends', async () => {
    await render([]);
    const input = host.querySelector('input') as HTMLInputElement;
    await act(async () => {
      const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setValue.call(input, 'http');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.textContent).toContain('http.request-url');
    expect(host.textContent).not.toContain('http.request-body');
    expect(host.textContent).not.toContain('http.response-body');
    expect(host.querySelector('[role="note"]')).toBeNull();
  });

  it('says a chosen one is never sent, and removes it', async () => {
    await render(['http.request-url', 'http.request-body']);
    const note = host.querySelector('[role="note"]');
    expect(note?.textContent).toContain('http.request-body');
    expect(note?.textContent).toContain('never sent');
    await act(async () => (note?.querySelector('button') as HTMLButtonElement).click());
    expect(onChange).toHaveBeenCalledWith(['http.request-url']);

    await render(['http.response-body'], true);
    expect(host.querySelector('[role="note"]')?.textContent).toContain('http.response-body');
    expect(host.querySelector('[role="note"] button')).toBeNull();
  });
});
