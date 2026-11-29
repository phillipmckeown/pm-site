// Builds /covers/projects/<slug>.svg and /covers/writing/<slug>.svg.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { coverSvg, generatedCoverUrl } from '../../../lib/cover';

export async function getStaticPaths() {
  // Same visibility rule as the rest of the site: drafts only in `npm run dev`.
  const visible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;
  const entries = [...(await getCollection('projects', visible)), ...(await getCollection('writing', visible))];
  return entries
    .filter((e) => generatedCoverUrl(e))
    .map((e) => ({ params: { collection: e.collection, slug: e.id }, props: { entry: e } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(coverSvg(props.entry), { headers: { 'Content-Type': 'image/svg+xml' } });
