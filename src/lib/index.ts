import type { Expression, FuseIndex, FuseResult, FuseSearchOptions, IFuseOptions } from 'fuse.js';

export { default, default as SvelteFuse } from './SvelteFuse.svelte';
export {
  createFuse,
  type CreateFuseOptions,
  type FuseController,
  type MaybeGetter
} from './createFuse.svelte.js';

export type ResultType<T> = FuseResult<T>[];
export type { Expression, FuseIndex, FuseResult, FuseSearchOptions, IFuseOptions };
