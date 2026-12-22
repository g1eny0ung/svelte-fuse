<script lang="ts">
  import {
    Check as CheckIcon,
    Copy as CopyIcon,
    Minus as MinusIcon,
    RotateCcw as ResetIcon,
    Search as SearchIcon,
    X as ClearIcon
  } from '@lucide/svelte';
  import { createFuse, type FuseResult, type IFuseOptions } from '#lib/index.js';
  import { contacts, type Contact } from './data.js';
  import { generateCodeSnippet, type ApiMode } from './codeGenerator.js';
  import { splitMatchSegments } from './highlight.js';

  const searchableKeys = ['name', 'email', 'phone', 'address', 'birthday'] as const;
  type SearchableKey = (typeof searchableKeys)[number];

  const sampleQueries = ['Jane', 'Elm', '1985', 'smith'];

  const apiTabs: Array<{ id: ApiMode; label: string }> = [
    { id: 'createFuse', label: 'createFuse' },
    { id: 'snippet', label: 'children snippet' },
    { id: 'bind', label: 'bind:result' }
  ];

  let keys = $state<SearchableKey[]>(['name', 'email']);
  let threshold = $state(0.6);
  let limitInput = $state('');
  let includeScore = $state(true);
  let includeMatches = $state(true);
  let ignoreLocation = $state(false);
  let isCaseSensitive = $state(false);
  let query = $state('');

  let apiMode = $state<ApiMode>('createFuse');
  let copied = $state(false);
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  const parsedLimit = $derived.by(() => {
    const trimmed = limitInput.trim();
    if (!trimmed) return undefined;
    const num = Number.parseInt(trimmed, 10);
    return Number.isFinite(num) && num > 0 ? num : undefined;
  });

  const fuseOptions = $derived<IFuseOptions<Contact>>({
    keys: [...keys],
    threshold,
    includeScore,
    includeMatches,
    ignoreLocation,
    isCaseSensitive
  });

  const searchOptions = $derived(parsedLimit ? { limit: parsedLimit } : undefined);

  const fuse = createFuse({
    list: contacts,
    options: () => fuseOptions,
    query: () => query,
    searchOptions: () => searchOptions
  });

  const hasQuery = $derived(query.trim().length > 0);

  type DisplayRow = {
    contact: Contact;
    match?: FuseResult<Contact>;
  };

  const displayRows = $derived<DisplayRow[]>(
    hasQuery
      ? fuse.result.map((match) => ({ contact: match.item, match }))
      : contacts.map((contact) => ({ contact }))
  );

  const codeSnippet = $derived(
    generateCodeSnippet(apiMode, {
      keys: [...keys],
      threshold,
      limit: parsedLimit,
      includeScore,
      includeMatches,
      ignoreLocation,
      isCaseSensitive,
      query
    })
  );

  const toggleKey = (key: SearchableKey) => {
    if (keys.includes(key)) {
      keys = keys.filter((candidate) => candidate !== key);
    } else {
      keys = [...keys, key];
    }
  };

  const resetOptions = () => {
    keys = ['name', 'email'];
    threshold = 0.6;
    limitInput = '';
    includeScore = true;
    includeMatches = true;
    ignoreLocation = false;
    isCaseSensitive = false;
    query = '';
  };

  const copyCode = async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    await navigator.clipboard.writeText(codeSnippet);
    copied = true;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copied = false;
    }, 1500);
  };
</script>

{#snippet highlightedCell(
  value: string,
  match: FuseResult<Contact> | undefined,
  key: SearchableKey
)}
  {#if includeMatches && hasQuery && match?.matches}
    {#each splitMatchSegments(value, match.matches, key) as segment, idx (idx)}
      {#if segment.matched}
        <mark class="rounded bg-amber-200/80 px-0.5 text-gray-900">{segment.text}</mark>
      {:else}
        {segment.text}
      {/if}
    {/each}
  {:else}
    {value}
  {/if}
{/snippet}

<div class="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
  <header class="border-b border-gray-200 py-6 sm:py-8">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2.5">
          <h1 class="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Svelte Fuse</h1>
          <span
            class="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs font-medium text-gray-600"
          >
            Svelte 5 + Fuse.js v7
          </span>
        </div>
        <p class="mt-1.5 text-sm text-gray-500">
          Interactive playground &amp; docs for <code class="font-mono text-gray-700">
            svelte-fuse
          </code>. Tweak options on the left to test fuzzy search and generate live code.
        </p>
      </div>

      <div class="flex items-center gap-2.5">
        <a
          href="https://www.npmjs.com/package/svelte-fuse"
          target="_blank"
          rel="noreferrer"
          aria-label="npm"
          class="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
        >
          <img src="/logo-npm.svg" alt="" class="size-4 rounded-[2px]" />
          <span class="hidden text-sm font-medium sm:inline-block">npm</span>
        </a>

        <a
          href="https://github.com/g1eny0ung/svelte-fuse"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          class="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
        >
          <img src="/logo-github.svg" alt="" class="size-4" />
          <span class="hidden text-sm font-medium sm:inline-block">GitHub</span>
        </a>
      </div>
    </div>
  </header>

  <main class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
    <!-- Left column: Interactive Props & Live Code -->
    <section class="space-y-6 lg:col-span-5">
      <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-2xs">
        <div class="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h2 class="text-sm font-semibold text-gray-900">Props &amp; Fuse Options</h2>
            <p class="text-xs text-gray-500">Changes apply immediately to the search results.</p>
          </div>
          <button
            type="button"
            onclick={resetOptions}
            class="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
          >
            <ResetIcon aria-hidden="true" class="size-3.5" />
            Reset
          </button>
        </div>

        <div class="mt-4 space-y-5">
          <!-- Keys -->
          <div>
            <div class="mb-2 flex items-center justify-between">
              <span class="text-xs font-medium text-gray-700">
                <code class="font-mono">options.keys</code>
              </span>
              <span class="text-xs text-gray-400">{keys.length} selected</span>
            </div>
            <div role="group" aria-label="Searchable fields" class="flex flex-wrap gap-1.5">
              {#each searchableKeys as key (key)}
                {const active = $derived(keys.includes(key))}
                <button
                  type="button"
                  aria-pressed={active}
                  onclick={() => toggleKey(key)}
                  class="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition {active
                    ? 'border-gray-900 bg-gray-900 text-white'
                    : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'}"
                >
                  {#if active}
                    <CheckIcon aria-hidden="true" class="size-3.5" strokeWidth={2} />
                  {:else}
                    <MinusIcon aria-hidden="true" class="size-3.5" strokeWidth={2} />
                  {/if}
                  {key}
                </button>
              {/each}
            </div>
          </div>

          <!-- Threshold -->
          <div>
            <div class="mb-1.5 flex items-center justify-between">
              <label for="threshold" class="text-xs font-medium text-gray-700">
                <code class="font-mono">options.threshold</code>
              </label>
              <span class="rounded bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-700">
                {threshold.toFixed(2)}
              </span>
            </div>
            <input
              id="threshold"
              type="range"
              min="0"
              max="1"
              step="0.05"
              bind:value={threshold}
              class="w-full cursor-pointer accent-gray-900"
            />
            <div class="mt-1 flex justify-between text-[11px] text-gray-400">
              <span>0.0 (exact match)</span>
              <span>0.6 (default)</span>
              <span>1.0 (match anything)</span>
            </div>
          </div>

          <!-- Limit -->
          <div>
            <label for="limit" class="mb-1.5 block text-xs font-medium text-gray-700">
              <code class="font-mono">searchOptions.limit</code>
            </label>
            <input
              id="limit"
              type="number"
              min="1"
              max={contacts.length}
              placeholder="Unlimited"
              bind:value={limitInput}
              class="w-full rounded-md border-gray-200 py-1.5 text-sm text-gray-900 placeholder:text-gray-400"
            />
          </div>

          <!-- Boolean toggles -->
          <div class="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
            <label
              class="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
            >
              <input
                type="checkbox"
                bind:checked={includeScore}
                class="rounded border-gray-300 text-gray-900 focus:ring-gray-900"
              />
              <code class="font-mono">includeScore</code>
            </label>

            <label
              class="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
            >
              <input
                type="checkbox"
                bind:checked={includeMatches}
                class="rounded border-gray-300 text-gray-900 focus:ring-gray-900"
              />
              <code class="font-mono">includeMatches</code>
            </label>

            <label
              class="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
            >
              <input
                type="checkbox"
                bind:checked={ignoreLocation}
                class="rounded border-gray-300 text-gray-900 focus:ring-gray-900"
              />
              <code class="font-mono">ignoreLocation</code>
            </label>

            <label
              class="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
            >
              <input
                type="checkbox"
                bind:checked={isCaseSensitive}
                class="rounded border-gray-300 text-gray-900 focus:ring-gray-900"
              />
              <code class="font-mono">isCaseSensitive</code>
            </label>
          </div>
        </div>
      </div>

      <!-- Live Code Preview -->
      <div class="overflow-hidden rounded-xl border border-gray-200 bg-gray-950 shadow-2xs">
        <div
          class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 px-3 py-2"
        >
          <div role="tablist" aria-label="API usage style" class="flex items-center gap-1">
            {#each apiTabs as tab (tab.id)}
              <button
                type="button"
                role="tab"
                aria-selected={apiMode === tab.id}
                onclick={() => (apiMode = tab.id)}
                class="cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition {apiMode ===
                tab.id
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-400 hover:text-gray-200'}"
              >
                {tab.label}
              </button>
            {/each}
          </div>

          <button
            type="button"
            onclick={copyCode}
            class="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-gray-700 px-2.5 py-1 text-xs font-medium text-gray-300 transition hover:bg-gray-800 hover:text-white"
          >
            {#if copied}
              <CheckIcon aria-hidden="true" class="size-3.5 text-emerald-400" />
              Copied
            {:else}
              <CopyIcon aria-hidden="true" class="size-3.5" />
              Copy
            {/if}
          </button>
        </div>

        <pre class="overflow-x-auto p-4 text-xs leading-relaxed text-gray-100"><code
            >{codeSnippet}</code
          ></pre>
      </div>
    </section>

    <!-- Right column: Search & Live Results Table -->
    <section class="space-y-4 lg:col-span-7">
      <div class="rounded-xl border border-gray-200 bg-white p-4 shadow-2xs">
        <div class="relative">
          <label for="Search" class="sr-only">Search</label>
          <SearchIcon
            aria-hidden="true"
            class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            id="Search"
            placeholder="Search contacts (e.g. Jane, Elm, 1985)..."
            class="w-full rounded-lg border-gray-200 py-2.5 ps-9 pe-9 text-sm"
            bind:value={query}
          />
          {#if query}
            <button
              type="button"
              aria-label="Clear search"
              onclick={() => (query = '')}
              class="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              <ClearIcon aria-hidden="true" class="size-4" />
            </button>
          {/if}
        </div>

        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
          <div class="flex flex-wrap items-center gap-1.5">
            <span>Try:</span>
            {#each sampleQueries as sample (sample)}
              <button
                type="button"
                onclick={() => (query = sample)}
                class="cursor-pointer rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 font-mono text-gray-700 transition hover:bg-gray-100"
              >
                {sample}
              </button>
            {/each}
          </div>

          <span>
            Showing <strong class="font-medium text-gray-900">{displayRows.length}</strong> of
            {contacts.length} contacts
          </span>
        </div>
      </div>

      <div class="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-2xs">
        <table class="min-w-full divide-y-2 divide-gray-200 text-sm">
          <thead class="bg-gray-50/70 ltr:text-left rtl:text-right">
            <tr>
              <th class="px-4 py-2.5 font-medium whitespace-nowrap text-gray-900">id</th>
              {#if includeScore}
                <th class="px-4 py-2.5 font-medium whitespace-nowrap text-gray-900">score</th>
              {/if}
              {#each searchableKeys as key (key)}
                <th class="px-4 py-2.5 font-medium whitespace-nowrap text-gray-900">{key}</th>
              {/each}
            </tr>
          </thead>

          <tbody class="divide-y divide-gray-200">
            {#each displayRows as row (row.contact.id)}
              <tr class="*:px-4 *:py-2.5 *:whitespace-nowrap odd:bg-gray-50/50">
                <td class="font-medium text-gray-900">{row.contact.id}</td>
                {#if includeScore}
                  <td class="font-mono text-xs text-gray-500">
                    {row.match?.score !== undefined ? row.match.score.toFixed(3) : '—'}
                  </td>
                {/if}
                <td class="text-gray-700">
                  {@render highlightedCell(row.contact.name, row.match, 'name')}
                </td>
                <td class="text-gray-700">
                  {@render highlightedCell(row.contact.email, row.match, 'email')}
                </td>
                <td class="text-gray-700">
                  {@render highlightedCell(row.contact.phone, row.match, 'phone')}
                </td>
                <td class="text-gray-700">
                  {@render highlightedCell(row.contact.address, row.match, 'address')}
                </td>
                <td class="text-gray-700">
                  {@render highlightedCell(row.contact.birthday, row.match, 'birthday')}
                </td>
              </tr>
            {:else}
              <tr>
                <td
                  colspan={searchableKeys.length + (includeScore ? 2 : 1)}
                  class="px-4 py-10 text-center text-gray-500"
                >
                  {#if keys.length === 0}
                    Select at least one key in <code class="font-mono">options.keys</code> to search.
                  {:else}
                    No matching contacts found for <strong class="font-medium text-gray-700">
                      "{query}"
                    </strong>.
                  {/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  </main>
</div>
