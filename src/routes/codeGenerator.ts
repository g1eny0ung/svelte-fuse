export type ApiMode = 'createFuse' | 'snippet' | 'bind';

export type PlaygroundCodeConfig = {
  keys: string[];
  threshold: number;
  limit: number | undefined;
  includeScore: boolean;
  includeMatches: boolean;
  ignoreLocation: boolean;
  isCaseSensitive: boolean;
  query: string;
};

function formatOptionsLines(config: PlaygroundCodeConfig): string[] {
  const lines: string[] = [];
  const keysList = config.keys.map((k) => `'${k}'`).join(', ');
  lines.push(`    keys: [${keysList}]`);

  if (config.threshold !== 0.6) {
    lines.push(`    threshold: ${config.threshold}`);
  }
  if (config.includeScore) {
    lines.push(`    includeScore: true`);
  }
  if (config.includeMatches) {
    lines.push(`    includeMatches: true`);
  }
  if (config.ignoreLocation) {
    lines.push(`    ignoreLocation: true`);
  }
  if (config.isCaseSensitive) {
    lines.push(`    isCaseSensitive: true`);
  }

  return lines;
}

export function generateCodeSnippet(mode: ApiMode, config: PlaygroundCodeConfig): string {
  const optionLines = formatOptionsLines(config);
  const optionsBlock = `{\n${optionLines.join(',\n')}\n  }`;
  const queryLiteral = JSON.stringify(config.query);
  const hasLimit = typeof config.limit === 'number' && config.limit > 0;

  if (mode === 'createFuse') {
    const searchOptionsLine = hasLimit ? `,\n    searchOptions: { limit: ${config.limit} }` : '';
    return `<script lang="ts">
  import { createFuse, type IFuseOptions } from 'svelte-fuse';
  import { contacts, type Contact } from './data.js';

  let options = $state<IFuseOptions<Contact>>(${optionsBlock});
  let query = $state(${queryLiteral});

  const fuse = createFuse({
    list: contacts,
    options: () => options,
    query: () => query${searchOptionsLine}
  });
</script>

<input bind:value={query} placeholder="Search..." />

<ul>
  {#each fuse.result as match (match.refIndex)}
    <li>{match.item.name}</li>
  {/each}
</ul>`;
  }

  const searchOptionsProp = hasLimit ? ` searchOptions={{ limit: ${config.limit} }}` : '';

  if (mode === 'snippet') {
    return `<script lang="ts">
  import SvelteFuse, { type IFuseOptions } from 'svelte-fuse';
  import { contacts, type Contact } from './data.js';

  let options = $state<IFuseOptions<Contact>>(${optionsBlock});
  let query = $state(${queryLiteral});
</script>

<input bind:value={query} placeholder="Search..." />

<SvelteFuse list={contacts} {options} {query}${searchOptionsProp}>
  {#snippet children(result)}
    <ul>
      {#each result as match (match.refIndex)}
        <li>{match.item.name}</li>
      {/each}
    </ul>
  {/snippet}
</SvelteFuse>`;
  }

  return `<script lang="ts">
  import SvelteFuse, { type IFuseOptions, type ResultType } from 'svelte-fuse';
  import { contacts, type Contact } from './data.js';

  let options = $state<IFuseOptions<Contact>>(${optionsBlock});
  let query = $state(${queryLiteral});
  let result = $state<ResultType<Contact>>([]);
</script>

<input bind:value={query} placeholder="Search..." />

<SvelteFuse list={contacts} {options} {query}${searchOptionsProp} bind:result />

<ul>
  {#each result as match (match.refIndex)}
    <li>{match.item.name}</li>
  {/each}
</ul>`;
}
