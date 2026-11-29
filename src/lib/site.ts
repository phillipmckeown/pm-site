import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Post = CollectionEntry<'writing'>;
export type Category = Project['data']['category'];

export const SITE = {
  name: 'Phillip McKeown',
  description: 'Phillip McKeown teaches Experience Design at Madison College. Case studies, side projects, writing and what he is working on now.',
  email: 'hello@example.com',
  linkedin: 'https://www.linkedin.com/',
  resume: '/resume.pdf',
};

export const CATEGORY: Record<Category, { label: string; plural: string; tag: string; index: string }> = {
  work: { label: 'Work', plural: 'Work', tag: 'pm-tag--work', index: 'pm-section-head__index--work' },
  project: { label: 'Side project', plural: 'Side projects', tag: 'pm-tag--project', index: 'pm-section-head__index--project' },
  passion: { label: 'Passion', plural: 'Passions', tag: 'pm-tag--passion', index: 'pm-section-head__index--passion' },
};

// Drafts show while you run `npm run dev` and stay off the live site.
const visible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;

export async function getProjects(category?: Category) {
  const all = await getCollection('projects', visible);
  return all
    .filter((p) => !category || p.data.category === category)
    .sort((a, b) => a.data.code.localeCompare(b.data.code));
}

export async function getPosts() {
  const all = await getCollection('writing', visible);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const projectUrl = (p: Project) => (p.data.category === 'work' ? `/work/${p.id}/` : `/projects/${p.id}/`);
export const postUrl = (p: Post) => `/writing/${p.id}/`;

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
// Labels and logs: NOV 2026. Prose: November 12, 2026.
export const labelDate = (d: Date) => `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
export const proseDate = (d: Date) =>
  d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const readingTime = (body = '') => `${Math.max(1, Math.round(body.split(/\s+/).length / 230))} min`;

export const headlineClass = (h?: string) => (h ? `feature-${h}` : 'display');
