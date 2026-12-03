import Fuse, {
  type Expression,
  type FuseIndex,
  type FuseResult,
  type FuseSearchOptions,
  type IFuseOptions
} from 'fuse.js';

export type MaybeGetter<T> = T | (() => T);

export type CreateFuseOptions<T> = {
  list: MaybeGetter<ReadonlyArray<T>>;
  options?: MaybeGetter<IFuseOptions<T> | undefined>;
  query?: MaybeGetter<string | Expression | undefined>;
  searchOptions?: MaybeGetter<FuseSearchOptions | undefined>;
  index?: MaybeGetter<FuseIndex<T> | undefined>;
};

export type FuseController<T> = {
  readonly instance: Fuse<T>;
  readonly result: FuseResult<T>[];
  search: (query: string | Expression, searchOptions?: FuseSearchOptions) => FuseResult<T>[];
};

function resolve<V>(value: MaybeGetter<V>): V {
  return typeof value === 'function' ? (value as () => V)() : value;
}

function isEmptyQuery(query: string | Expression | undefined): boolean {
  return query === undefined || (typeof query === 'string' && query.trim() === '');
}

export function createFuse<T>(config: CreateFuseOptions<T>): FuseController<T> {
  const instance = $derived(
    new Fuse(
      resolve(config.list),
      config.options !== undefined ? resolve(config.options) : undefined,
      config.index !== undefined ? resolve(config.index) : undefined
    )
  );

  const result = $derived.by(() => {
    const query = config.query !== undefined ? resolve(config.query) : undefined;
    if (isEmptyQuery(query)) {
      return [] as FuseResult<T>[];
    }
    const searchOptions =
      config.searchOptions !== undefined ? resolve(config.searchOptions) : undefined;
    return instance.search(query!, searchOptions);
  });

  return {
    get instance() {
      return instance;
    },
    get result() {
      return result;
    },
    search(query, searchOptions) {
      if (isEmptyQuery(query)) {
        return [] as FuseResult<T>[];
      }
      const resolvedSearchOptions =
        searchOptions ??
        (config.searchOptions !== undefined ? resolve(config.searchOptions) : undefined);
      return instance.search(query, resolvedSearchOptions);
    }
  };
}
