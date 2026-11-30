/*
 * SPDX-FileCopyrightText: 2026 Coffey Labs LLC
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import type { Schema } from '@/types/schema';

type Reply = [string, Record<string, unknown>, string][];
const queries: { objectName: string; answer: (r: Reply) => void }[] = [];
vi.mock('@/services/jmap/client', () => ({
  getAccountId: () => 'a',
  jmapQueryAndGet: (objectName: string) => new Promise<Reply>((answer) => queries.push({ objectName, answer })),
  jmapGetBatched: vi.fn(async () => []),
  jmapQueryAll: vi.fn(async () => []),
  jmapSet: vi.fn(),
}));

const { useSchemaStore } = await import('@/stores/schemaStore');
const { DynamicList } = await import('./DynamicList');

const list = (title: string) => ({
  title,
  subtitle: '',
  singularName: title,
  pluralName: title,
  columns: [{ name: 'name', label: 'Name' }],
});
const object = { type: 'object', description: '', permissionPrefix: 'x' };
const fields = { properties: { name: { description: '', type: { type: 'string', format: 'string' } } } };
const schema = {
  objects: { 'x:Alpha': object, 'x:Beta': object },
  schemas: { 'x:Alpha': { type: 'single', schemaName: 'Alpha' }, 'x:Beta': { type: 'single', schemaName: 'Beta' } },
  fields: { Alpha: fields, Beta: fields },
  forms: {},
  lists: { 'x:Alpha': list('Alphas'), 'x:Beta': list('Betas') },
  enums: {},
  dashboards: [],
  layouts: [],
} as unknown as Schema;

const reply = (objectName: string, names: string[]): Reply => [
  [`${objectName}/query`, { ids: names, total: names.length }, '0'],
  [`${objectName}/get`, { list: names.map((name) => ({ id: name, name })) }, '1'],
];

let host: HTMLDivElement;
let root: Root;
const render = (viewName: string) =>
  act(() =>
    root.render(
      <MemoryRouter>
        <DynamicList viewName={viewName} />
      </MemoryRouter>,
    ),
  );

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  queries.length = 0;
  useSchemaStore.setState({ schema });
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe('DynamicList', () => {
  it("drops a slow reply for the list it showed before, keeping the new list's rows", async () => {
    render('x:Alpha');
    render('x:Beta');
    const alpha = queries.find((q) => q.objectName === 'x:Alpha')!;
    const beta = queries.find((q) => q.objectName === 'x:Beta')!;
    await act(async () => beta.answer(reply('x:Beta', ['beta-one'])));
    expect(host.textContent).toContain('beta-one');
    await act(async () => alpha.answer(reply('x:Alpha', ['alpha-one'])));
    expect(host.textContent).toContain('beta-one');
    expect(host.textContent).not.toContain('alpha-one');
  });
});
