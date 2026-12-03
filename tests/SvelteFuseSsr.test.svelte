<script lang="ts">
  import SvelteFuse from '$lib/index.js';

  type Props = {
    query: string;
  };

  let { query }: Props = $props();

  const contacts = [{ name: 'John Doe' }, { name: 'Jane Doe' }];
  const options = { keys: ['name'] };
</script>

<SvelteFuse list={contacts} {options} {query}>
  {#snippet children(matches)}
    <ul>
      {#each matches as match (match.refIndex)}
        <li>{match.item.name}</li>
      {/each}
    </ul>
  {/snippet}
</SvelteFuse>
