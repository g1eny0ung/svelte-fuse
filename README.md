# Svelte Fuse

[![npm version](https://img.shields.io/npm/v/svelte-fuse)](https://www.npmjs.com/package/svelte-fuse)
[![CI](https://github.com/g1eny0ung/svelte-fuse/actions/workflows/ci.yml/badge.svg)](https://github.com/g1eny0ung/svelte-fuse/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/npm/l/svelte-fuse)](LICENSE)

Svelte 5 wrapper for [Fuse.js](https://fusejs.io/).

## Installation

> Requires **Svelte 5** (`svelte ^5.0.0`) and **Node.js >= 22**.

### NPM

```bash
npm install svelte-fuse
```

### Yarn

```bash
yarn add svelte-fuse
```

### PNPM

```bash
pnpm add svelte-fuse
```

## Usage

### Live demo

You can view the [demo](https://svelte-fuse.vercel.app/) and its [source code](https://github.com/g1eny0ung/svelte-fuse/blob/main/src/routes/%2Bpage.svelte) for a working example.

### Reactive API (`createFuse`, recommended for Svelte 5 & SSR)

`createFuse` uses Svelte 5 `$derived` runes under the hood—zero effects, no extra render pass, and full SSR support:

```svelte
<script lang="ts">
  import { createFuse, type IFuseOptions } from 'svelte-fuse';

  type Contact = {
    id: number;
    name: string;
    email: string;
  };

  const contacts: Contact[] = [
    { id: 1, name: 'John Doe', email: 'johndoe@example.com' }
    // ...
  ];

  let fuseOptions = $state<IFuseOptions<Contact>>({
    keys: ['name']
  });
  let query = $state('');

  const fuse = createFuse({
    list: contacts, // accepts a value or () => getter
    options: () => fuseOptions,
    query: () => query
  });
</script>

<input bind:value={query} placeholder="Search..." />

<ul>
  {#each fuse.result as match (match.refIndex)}
    <li>{match.item.name}</li>
  {/each}
</ul>
```

#### `createFuse` Options & Return Value

| Option          | Type                                             | Description                                         |
| --------------- | ------------------------------------------------ | --------------------------------------------------- |
| `list`          | `MaybeGetter<ReadonlyArray<T>>`                  | The list of items to search.                        |
| `options`       | `MaybeGetter<IFuseOptions<T> \| undefined>`      | Optional Fuse.js options.                           |
| `query`         | `MaybeGetter<string \| Expression \| undefined>` | Optional reactive search query.                     |
| `searchOptions` | `MaybeGetter<FuseSearchOptions \| undefined>`    | Optional Fuse.js search options (e.g. `{ limit }`). |
| `index`         | `MaybeGetter<FuseIndex<T> \| undefined>`         | Optional pre-generated Fuse.js index.               |

Returns a `FuseController<T>` object:

- `result`: reactive `FuseResult<T>[]` derived from `query` (returns `[]` for empty/whitespace queries).
- `instance`: the reactive `Fuse<T>` instance.
- `search(query, searchOptions?)`: run an imperative search against the current `instance`.

### Component API (`<SvelteFuse>`)

#### With `children` snippet (SSR-safe)

```svelte
<script lang="ts">
  import SvelteFuse from 'svelte-fuse';

  const contacts = [{ name: 'John Doe' }, { name: 'Jane Doe' }];
  let query = $state('');
</script>

<SvelteFuse list={contacts} options={{ keys: ['name'] }} {query}>
  {#snippet children(result)}
    <ul>
      {#each result as match (match.refIndex)}
        <li>{match.item.name}</li>
      {/each}
    </ul>
  {/snippet}
</SvelteFuse>
```

#### With `bind:result`

```svelte
<script lang="ts">
  import SvelteFuse, { type IFuseOptions, type ResultType } from 'svelte-fuse';

  type Contact = {
    id: number;
    name: string;
    email: string;
  };

  const contacts: Contact[] = [
    { id: 1, name: 'John Doe', email: 'johndoe@example.com' }
    // ...
  ];

  let fuseOptions = $state<IFuseOptions<Contact>>({
    keys: ['name']
  });
  let query = $state('');
  let result = $state<ResultType<Contact>>([]);
</script>

<SvelteFuse list={contacts} options={fuseOptions} {query} bind:result />
```

### Props (`<SvelteFuse>`)

| Name            | Type                       | Default | Description                                         |
| --------------- | -------------------------- | ------- | --------------------------------------------------- |
| `list`          | `ReadonlyArray<T>`         | —       | The list of items to search.                        |
| `options`       | `IFuseOptions<T>`          | —       | Optional Fuse.js options.                           |
| `query`         | `string \| Expression`     | `''`    | The search query (string or Fuse.js expression).    |
| `searchOptions` | `FuseSearchOptions`        | —       | Optional Fuse.js search options (e.g. `{ limit }`). |
| `index`         | `FuseIndex<T>`             | —       | Optional pre-generated Fuse.js index.               |
| `result`        | `ResultType<T>` (bindable) | —       | The search result (synced via `$effect.pre`).       |
| `children`      | `Snippet<[ResultType<T>]>` | —       | Optional snippet receiving `result` (SSR-safe).     |

### Exported Types

`svelte-fuse` re-exports common Fuse.js v7 types so you don't need to install `fuse.js` separately:

- `ResultType<T>` (`FuseResult<T>[]`)
- `FuseResult<T>`
- `IFuseOptions<T>`
- `FuseSearchOptions`
- `Expression`
- `FuseIndex<T>`
- `CreateFuseOptions<T>`, `FuseController<T>`, `MaybeGetter<T>`

## Migration from 0.1.x

- **`query` prop is now one-way**: replace `<SvelteFuse ... bind:query bind:result />` with `<SvelteFuse ... {query} bind:result />` (or switch to `createFuse` / `children` snippet).
- **Fuse.js v7 types**: replace `Fuse.IFuseOptions<T>` / `Fuse.FuseResult<T>` namespace references with named type imports directly from `svelte-fuse` (`import type { IFuseOptions, FuseResult } from 'svelte-fuse'`).

## How to contribute

If you have any ideas on how to improve this project, feel free to contribute. To do so, you can either open an issue or a pull request.

This project was developed with `@sveltejs/package`. Please read <https://svelte.dev/docs/kit/packaging> first if you want to change the source code.

```bash
pnpm install
pnpm dev       # start demo dev server
pnpm check     # run svelte-check
pnpm lint      # run Prettier & ESLint
pnpm test:run  # run SSR and browser tests
```

## License

Under the [MIT License](LICENSE).
