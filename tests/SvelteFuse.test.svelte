<script lang="ts">
  import SvelteFuse, {
    createFuse,
    type Expression,
    type FuseSearchOptions,
    type IFuseOptions,
    type ResultType
  } from '$lib/index.js';

  type Contact = {
    name: string;
    email: string;
  };

  let contacts = $state<Contact[]>([
    { name: 'John Doe', email: 'john@example.com' },
    { name: 'Jane Doe', email: 'jane@example.com' }
  ]);
  let options = $state<IFuseOptions<Contact>>({ keys: ['name'] });
  let query = $state('');
  let searchOptions = $state<FuseSearchOptions | undefined>(undefined);
  let result = $state<ResultType<Contact>>([]);
  let uninitializedResult = $state<ResultType<Contact>>();

  // Test createFuse with primitive list (no options) & expression query
  let tags = $state(['svelte', 'rust', 'typescript']);
  let tagQuery = $state<string | Expression>('');
  const tagFuse = createFuse({
    list: () => tags,
    query: () => tagQuery
  });

  function addContact() {
    contacts = [...contacts, { name: 'Alice Smith', email: 'alice@example.com' }];
  }

  function enableEmailSearch() {
    options = { keys: ['name', 'email'] };
  }

  function limitToOne() {
    searchOptions = { limit: 1 };
  }
</script>

<label>
  Search
  <input bind:value={query} />
</label>

<button type="button" onclick={addContact}>Add contact</button>
<button type="button" onclick={enableEmailSearch}>Enable email search</button>
<button type="button" onclick={limitToOne}>Limit to 1</button>

<SvelteFuse list={contacts} {options} {query} {searchOptions} bind:result>
  {#snippet children(matches)}
    <ul data-testid="snippet-results">
      {#each matches as match (match.refIndex)}
        <li>{match.item.name}</li>
      {/each}
    </ul>
  {/snippet}
</SvelteFuse>

<SvelteFuse list={contacts} {options} {query} bind:result={uninitializedResult} />

<ul data-testid="bound-results">
  {#each result as match (match.refIndex)}
    <li>{match.item.name}</li>
  {/each}
</ul>

<ul data-testid="uninitialized-results">
  {#each uninitializedResult ?? [] as match (match.refIndex)}
    <li>{match.item.name}</li>
  {/each}
</ul>

<label>
  Tag search
  <input
    value={typeof tagQuery === 'string' ? tagQuery : ''}
    oninput={(e) => (tagQuery = e.currentTarget.value)}
  />
</label>

<ul data-testid="tag-results">
  {#each tagFuse.result as match (match.refIndex)}
    <li>{match.item}</li>
  {/each}
</ul>
