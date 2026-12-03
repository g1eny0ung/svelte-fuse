# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.0] - 2026-12-03

### Added

- Reactive Svelte 5 `createFuse` API built on `$derived` (SSR-safe, supports values or getter functions, `options`, `query`, `searchOptions`, and `index`).
- SSR-safe `children` snippet prop on `<SvelteFuse>`.
- Named export `SvelteFuse` alongside default export, plus re-exported Fuse.js v7 types (`FuseResult`, `IFuseOptions`, `FuseSearchOptions`, `Expression`, `FuseIndex`).
- Support for `Expression` logical queries, `searchOptions`, and pre-built `FuseIndex`.

### Changed

- Upgraded `fuse.js` from `^6.6.2` to `^7.5.0`.
- Made `<SvelteFuse>` `query` a one-way input prop (removed `$bindable()`; update `bind:query` to `{query}`).
- Made `<SvelteFuse>` `options`, `query`, `searchOptions`, `index`, `result`, and `children` optional.
- Switched `bind:result` synchronization from `$effect` to `$effect.pre`.
- Raised minimum Node.js engine requirement to `>=22.0.0`.

### Fixed

- Allow binding initially `undefined` state to `bind:result` without triggering Svelte 5 `props_invalid_value`.
- Treat whitespace-only string queries as empty (returning `[]`).

## [0.1.0] - 2026-08-02

### Changed

- Upgrade to svelte 5

## [0.0.1] - 2023-08-06

- Initial release

[Unreleased]: https://github.com/g1eny0ung/svelte-fuse/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/g1eny0ung/svelte-fuse/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/g1eny0ung/svelte-fuse/compare/v0.0.1...v0.1.0
[0.0.1]: https://github.com/g1eny0ung/svelte-fuse/releases/tag/v0.0.1
