import type { FuseResultMatch } from 'fuse.js';

export type TextSegment = {
  text: string;
  matched: boolean;
};

export function splitMatchSegments(
  text: string,
  matches: readonly FuseResultMatch[] | undefined,
  key: string
): TextSegment[] {
  if (!matches?.length) {
    return [{ text, matched: false }];
  }

  const keyMatches = matches.filter((m) => m.key === key);
  if (!keyMatches.length) {
    return [{ text, matched: false }];
  }

  const ranges: Array<[number, number]> = [];
  for (const match of keyMatches) {
    for (const [start, end] of match.indices) {
      if (start <= end) {
        ranges.push([Math.max(0, start), Math.min(text.length - 1, end)]);
      }
    }
  }

  if (!ranges.length) {
    return [{ text, matched: false }];
  }

  ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const merged: Array<[number, number]> = [ranges[0]];
  for (let i = 1; i < ranges.length; i++) {
    const [start, end] = ranges[i];
    const last = merged[merged.length - 1];
    if (start <= last[1] + 1) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const [start, end] of merged) {
    if (cursor < start) {
      segments.push({ text: text.slice(cursor, start), matched: false });
    }
    segments.push({ text: text.slice(start, end + 1), matched: true });
    cursor = end + 1;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), matched: false });
  }

  return segments;
}
