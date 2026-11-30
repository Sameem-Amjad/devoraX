/**
 * Anchor text for a path on this site, read from the page data, so a guide's
 * "Read next" list and its closing link always use the target page's own label
 * (a door page's nav_label, an article's title, a tool's name).
 *
 * Server-only: it imports the content modules. An unknown path stops the
 * build, which is the point: a related link to a page that does not exist (or
 * was renamed) must not ship as a dead link.
 */
import { INSIGHTS } from '@/data/insights';
import { getSolution, solutionLabel } from '@/data/solutions';
import { TOOLS } from '@/data/tools';

const FIXED: Record<string, string> = {
  '/services': 'Services',
  '/pricing': 'Pricing and terms',
  '/insights': 'Engineering insights',
  '/tools': 'Free tools',
  '/glossary': 'Glossary',
  '/projects': 'Work',
  '/reviews': 'Reviews',
  '/book': 'Book a free call',
};

export function labelForPath(path: string): string {
  const [bare] = path.split('#');
  if (FIXED[bare]) return FIXED[bare];
  const insight = /^\/insights\/([a-z0-9-]+)$/.exec(bare);
  if (insight) {
    const a = INSIGHTS.find((i) => i.slug === insight[1]);
    if (a) return a.title;
  }
  const solution = /^\/solutions\/([a-z0-9-]+)$/.exec(bare);
  if (solution) {
    const s = getSolution(solution[1]);
    if (s) return solutionLabel(s);
  }
  const tool = /^\/tools\/([a-z0-9-]+)$/.exec(bare);
  if (tool) {
    const t = TOOLS.find((x) => x.slug === tool[1]);
    if (t) return t.name;
  }
  throw new Error(`labelForPath: no page on this site at "${path}" (src/lib/siteLinks.ts)`);
}
