import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

// Every item belongs to exactly one content type. The type picks its tag,
// its ID prefix and its color (see the pm_ds README).
const category = z.enum(['work', 'project', 'passion']);

// Optional feature face for the page title. Leave it out to use Geist `display`.
const headline = z.enum(['dot', 'stretch', 'spec', 'ink']).optional();

// Generated covers (see src/lib/cover.ts). Side projects can draw a collage or a bike.
const coverSubject = z.enum(['collage', 'bike']).optional();

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      code: z.string().regex(/^[WPX]-\d{2}$/, 'IDs look like W-04, P-02 or X-01'),
      category,
      summary: z.string().max(120, 'Keep summaries to one sentence, under 120 characters'),
      topics: z.array(z.string()).max(3).default([]),
      year: z.string(),
      role: z.string(),
      lede: z.string().optional(),
      facts: z.array(z.object({ label: z.string(), value: z.string() })).max(4).optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      coverPrompt: z.string().optional(),
      coverSeed: z.number().int().optional(),
      coverSubject: coverSubject,
      autoCover: z.boolean().default(true),
      // Brand mark for creative work. SVG path relative to this file.
      coverMark: z.string().optional(),
      coverMarkStyle: z.enum(['stamp', 'line', 'color']).default('stamp'),
      coverMarkColor: z.enum(['ink', 'signal', 'blueprint', 'moss', 'bloom']).optional(),
      headline,
      order: z.number().default(100),
      draft: z.boolean().default(false),
    }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      dek: z.string(),
      type: z.enum(['Essay', 'Curriculum', 'Note']),
      date: z.coerce.date(),
      topics: z.array(z.string()).max(3).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      coverPrompt: z.string().optional(),
      coverSeed: z.number().int().optional(),
      coverSubject: coverSubject,
      autoCover: z.boolean().default(true),
      headline,
      draft: z.boolean().default(false),
    }),
});

const now = defineCollection({
  loader: file('./src/data/now.json'),
  schema: z.object({
    date: z.string(),
    lead: z.string(),
    text: z.string(),
    status: z.enum(['In progress', 'Paused', 'Shipped', 'Wrapped']),
  }),
});

export const collections = { projects, writing, now };
