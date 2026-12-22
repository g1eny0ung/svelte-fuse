import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import TestComponent from './SvelteFuse.test.svelte';

test('updates both bound result and children snippet when query changes', async () => {
  const screen = await render(TestComponent);

  await screen.getByLabelText('Search', { exact: true }).fill('Jane');

  const bound = screen.getByTestId('bound-results');
  const snippet = screen.getByTestId('snippet-results');
  const uninitialized = screen.getByTestId('uninitialized-results');

  await expect.element(bound.getByText('Jane Doe')).toBeVisible();
  await expect.element(bound.getByText('John Doe')).not.toBeInTheDocument();
  await expect.element(snippet.getByText('Jane Doe')).toBeVisible();
  await expect.element(snippet.getByText('John Doe')).not.toBeInTheDocument();
  await expect.element(uninitialized.getByText('Jane Doe')).toBeVisible();
  await expect.element(uninitialized.getByText('John Doe')).not.toBeInTheDocument();
});

test('returns empty results when query is cleared, whitespace-only, or matches nothing', async () => {
  const screen = await render(TestComponent);
  const input = screen.getByLabelText('Search', { exact: true });
  const bound = screen.getByTestId('bound-results');

  await input.fill('Jane');
  await expect.element(bound.getByText('Jane Doe')).toBeVisible();

  await input.fill('   ');
  await expect.element(bound.getByRole('listitem')).toHaveLength(0);

  await input.fill('zzzzzz');
  await expect.element(bound.getByText('Jane Doe')).not.toBeInTheDocument();

  await input.fill('');
  await expect.element(bound.getByText('Jane Doe')).not.toBeInTheDocument();
});

test('reacts to dynamic list, options, and searchOptions updates', async () => {
  const screen = await render(TestComponent);
  const input = screen.getByLabelText('Search', { exact: true });
  const bound = screen.getByTestId('bound-results');

  // Dynamic list update
  await input.fill('Alice');
  await expect.element(bound.getByText('Alice Smith')).not.toBeInTheDocument();

  await screen.getByRole('button', { name: 'Add contact' }).click();
  await expect.element(bound.getByText('Alice Smith')).toBeVisible();

  // Dynamic options update (enable searching by email)
  await input.fill('john@example.com');
  await expect.element(bound.getByText('John Doe')).not.toBeInTheDocument();

  await screen.getByRole('button', { name: 'Enable email search' }).click();
  await expect.element(bound.getByText('John Doe')).toBeVisible();

  // Dynamic searchOptions update (limit: 1)
  await input.fill('Doe');
  await expect.element(bound.getByText('John Doe')).toBeVisible();
  await expect.element(bound.getByText('Jane Doe')).toBeVisible();

  await screen.getByRole('button', { name: 'Limit to 1' }).click();
  await expect.element(bound.getByRole('listitem')).toHaveLength(1);
});

test('createFuse works with primitive arrays without options', async () => {
  const screen = await render(TestComponent);
  const tagInput = screen.getByLabelText('Tag search', { exact: true });
  const tagResults = screen.getByTestId('tag-results');

  await tagInput.fill('svelte');
  await expect.element(tagResults.getByText('svelte')).toBeVisible();
  await expect.element(tagResults.getByText('rust')).not.toBeInTheDocument();
});
