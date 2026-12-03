<script lang="ts" generics="T">
  import type { Snippet } from 'svelte';
  import type { Expression, FuseIndex, FuseResult, FuseSearchOptions, IFuseOptions } from 'fuse.js';
  import { createFuse } from './createFuse.svelte.js';

  type Props = {
    list: ReadonlyArray<T>;
    options?: IFuseOptions<T>;
    query?: string | Expression;
    searchOptions?: FuseSearchOptions;
    index?: FuseIndex<T>;
    result?: FuseResult<T>[];
    children?: Snippet<[FuseResult<T>[]]>;
  };

  let {
    list,
    options,
    query = '',
    searchOptions,
    index,
    // eslint-disable-next-line no-useless-assignment -- result is a bindable output prop
    result = $bindable([]),
    children
  }: Props = $props();

  const fuse = createFuse({
    list: () => list,
    options: () => options,
    query: () => query,
    searchOptions: () => searchOptions,
    index: () => index
  });

  $effect.pre(() => {
    result = fuse.result;
  });
</script>

{@render children?.(fuse.result)}
