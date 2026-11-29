# pm-site

Phillip McKeown's portfolio and blog, built with [Astro](https://astro.build) and styled with the pm_ds design system.

## Run it

You need Node.js 22.23.4 or newer (`node -v` to check).

```sh
npm install
npm run dev      # http://localhost:4321, drafts included
npm run build    # builds the live site into dist/, drafts left out
npm run preview  # serves dist/ so you can check the build
```

## Where things live

| Path | What it holds |
| --- | --- |
| `src/content/projects/` | One Markdown file per Work, Side project or Passion item |
| `src/content/writing/` | One Markdown file per post |
| `src/data/now.json` | The Now log, newest first |
| `src/pages/` | One file per page. `work/[slug].astro` and friends build a page for each item |
| `src/components/` | pm_ds components: SiteHeader, SectionHeader, ProjectCard, Tag, NowLog, FactList, PostRow, Media, Filter |
| `src/lib/site.ts` | Site name, email, LinkedIn and résumé links, plus shared helpers |
| `src/styles/site.css` | Page layout on top of pm_ds |
| `public/ds/pm/` | The pm_ds files, copied unchanged: `tokens.css`, `components/bundle.css`, fonts |

## Add a project

Create `src/content/projects/my-project.md`:

```md
---
title: Sun Prairie Mountain Bike Teams
code: P-01              # W- work, P- side project, X- passion. Keep it stable once published.
category: project       # work | project | passion
summary: One sentence, under 120 characters.
topics: [Identity, Apparel]   # up to three
year: "2026"            # or "Ongoing"
role: Brand designer
lede: Optional. One sentence under the title on the project page.
facts:                  # optional, up to four
  - { label: Role, value: Brand designer }
cover: ./images/cover.jpg   # optional, crop to 16:10
coverAlt: What the photo shows
coverPrompt: Optional. AI image prompt, if an AI tool made the cover.
# No cover? One is generated from the slug. Optional overrides:
# coverSeed: 1234           # try another generated image
# coverSubject: bike        # side projects only: collage | bike
# autoCover: false          # no generated cover; show the dot grid
headline: spec          # optional feature face: dot | stretch | spec | ink
draft: true             # remove to publish
---

## First section title

Each `##` heading opens a numbered section (01, 02, ...).
```

Images go in `src/content/projects/images/` and are referenced with a relative path, so Astro can resize them. In the body, use `![Alt text](./images/photo.jpg)`.

## Add a post

Create `src/content/writing/my-post.md` with `title`, `dek`, `type` (Essay, Curriculum or Note), `date` (2026-11-12), and optional `topics`, `cover`, `coverAlt`, `coverPrompt` (AI image prompt if applicable), `coverSeed`, `autoCover`, `headline` and `draft`.

## Generated covers

Any project or post without a `cover` gets an illustration in the pm_ds kit, drawn at build time and served from `/covers/projects/<slug>.svg` or `/covers/writing/<slug>.svg`. The category picks the style: Work and posts get line bundles, Side projects get a collage of shapes, Passions get contour maps. The seed comes from the slug, so the image stays the same until the slug changes.

- Don't like it? Add `coverSeed: <any number>` and preview seeds first with `npm run illustrate -- --type side --seed 41`.
- Side projects can use `coverSubject: bike`.
- `autoCover: false` turns it off and shows the dot grid.
- A real `cover` image always wins.

### Brand marks on creative work

A project can carry its client or project mark in the cover:

```md
coverMark: ./images/spmtb-symbol.svg   # SVG, relative to the Markdown file
coverMarkStyle: stamp                 # stamp | line | color
coverMarkColor: signal                # stamp and line: ink | signal | blueprint | moss | bloom
```

- `stamp` prints the mark in one palette color with the same ink texture as the art. The default.
- `line` draws it as an outline. Use it with a simple symbol; small type turns to mush.
- `color` keeps the mark's own colors, untextured, on a small paper plate. Use it when a brand can't be recolored, and for marks with small type.
- The mark takes the composition's anchor spot, and the art clears around its outline.
- Preview from the terminal: `npm run illustrate -- --type side --seed 3 --mark src/content/projects/images/spmtb-symbol.svg --mark-color signal`.
- Only client and project marks. The P mark never goes in an illustration.

The generator lives in `src/lib/illustrate.mjs`. Its colors copy the light values in `public/ds/pm/tokens.css`; update both together.

## Update Now

Add an entry to the top of `src/data/now.json`. Status is one of In progress, Paused, Shipped or Wrapped. Each `id` must be unique.

## Before launch

- Set `site` in `astro.config.mjs` to the real domain.
- Set `email`, `linkedin` and `resume` in `src/lib/site.ts`, and put the résumé PDF at `public/resume.pdf`.
- Replace placeholder copy: card roles, the "University name" line on the About page, and the draft items.
- Add images where the dot grid shows.

## Deploy (Cloudflare Pages)

1. Put this folder in a GitHub repository.
2. In Cloudflare, go to Workers & Pages, create a Pages project and connect the repo.
3. Build command `npm run build`, output directory `dist`. Set the `NODE_VERSION` environment variable to `22` if the build picks an older Node.
4. Add your custom domain under the project's Custom domains tab.

Every push to `main` rebuilds and publishes the site. Pull requests get their own preview links.

## Updating pm_ds

When the design system changes, copy the new `tokens.css`, `components/bundle.css` and fonts into `public/ds/pm/`. Don't edit those files here; put site-only rules in `src/styles/site.css`.
