// Generated covers. Every project and post without a `cover` image gets one,
// drawn by src/lib/illustrate.mjs at build time and served from /covers/.
// The seed comes from the slug, so a cover only changes if the slug does.
// Override per item with `coverSeed` (and `coverSubject` for side projects),
// or turn it off with `autoCover: false` to fall back to the dot grid.
// Projects can add a brand mark with `coverMark` (an SVG path relative to the
// Markdown file), styled by `coverMarkStyle` and `coverMarkColor`.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { illustrate, seedFrom } from './illustrate.mjs';
import type { Project, Post } from './site';

type Entry = Project | Post;
const TYPE = { work: 'work', project: 'side', passion: 'passions' } as const;

const isProject = (e: Entry): e is Project => e.collection === 'projects';

function markFor(e: Entry) {
  if (!isProject(e) || !e.data.coverMark || !e.filePath) return null;
  const file = resolve(dirname(e.filePath), e.data.coverMark);
  try {
    return { svg: readFileSync(file, 'utf8'), style: e.data.coverMarkStyle, color: e.data.coverMarkColor ?? 'ink' };
  } catch {
    throw new Error(`coverMark for ${e.id}: can't read ${file}`);
  }
}

export function coverOptions(e: Entry) {
  const category = isProject(e) ? e.data.category : 'work'; // posts are Work
  return {
    type: TYPE[category],
    seed: e.data.coverSeed ?? seedFrom(`${e.collection}/${e.id}`),
    subject: e.data.coverSubject ?? 'collage',
    mark: markFor(e),
  };
}

/** URL of the generated cover, or undefined when the item has a real cover or opts out. */
export function generatedCoverUrl(e: Entry) {
  if (e.data.cover || e.data.autoCover === false) return undefined;
  return `/covers/${e.collection}/${e.id}.svg`;
}

export const coverSvg = (e: Entry) => illustrate(coverOptions(e));
