import { describe, expect, test } from 'vitest';
import { render } from 'svelte/server';
import Fuse from 'fuse.js';
import { createFuse } from '$lib/index.js';
import SsrComponent from './SvelteFuseSsr.test.svelte';

describe('SSR & server-side usage', () => {
  test('renders SvelteFuse children snippet during SSR', () => {
    const { body } = render(SsrComponent, { props: { query: 'Jane' } });

    expect(body).toContain('Jane Doe');
    expect(body).not.toContain('John Doe');
  });

  test('createFuse computes results synchronously on the server', () => {
    const contacts = [
      { name: 'John Doe', role: 'admin' },
      { name: 'Jane Doe', role: 'editor' }
    ];
    const index = Fuse.createIndex(['name', 'role'], contacts);

    const fuse = createFuse({
      list: contacts,
      options: { keys: ['name', 'role'], useExtendedSearch: true },
      query: { $and: [{ name: 'Doe' }, { role: 'editor' }] },
      searchOptions: { limit: 1 },
      index
    });

    expect(fuse.result).toHaveLength(1);
    expect(fuse.result[0].item.name).toBe('Jane Doe');

    const manual = fuse.search('John');
    expect(manual).toHaveLength(1);
    expect(manual[0].item.name).toBe('John Doe');
  });

  test('returns empty results for whitespace-only queries', () => {
    const fuse = createFuse({
      list: ['alpha', 'beta'],
      query: ' '
    });

    expect(fuse.result).toEqual([]);
    expect(fuse.search('   ')).toEqual([]);
  });
});
