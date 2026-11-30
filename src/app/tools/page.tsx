import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { INSIGHTS, isChecklist } from '@/data/insights';
import { TOOLS, toolsUpdated } from '@/data/tools';
import { BreadcrumbTrail } from '@/components/seo/breadcrumb-trail';
import { BookCallCta } from '@/components/seo/book-call-cta';
import { JsonLd } from '@/components/seo/structured-data';
import { absoluteUrl, breadcrumbNode, pageMetadata, webPageNode } from '@/lib/seo';

const PATH = '/tools';
const TITLE = 'Free Tools for Founders and Developers';
const DESCRIPTION =
  'Free browser tools from DevoraX for apps built with Lovable, Bolt or Supabase: each runs on your device, keeps what you enter there, and prints its rules.';

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const ITEM_LIST_ID = `${absoluteUrl(PATH)}#itemlist`;
const trail = [{ name: 'Free tools', path: PATH }];

export default function ToolsPage() {
  // No hub without a tool to list: an empty router page must not be indexed.
  if (TOOLS.length === 0) notFound();

  const checklists = INSIGHTS.filter(isChecklist);
  const graph = [
    webPageNode({
      path: PATH,
      type: 'CollectionPage',
      name: TITLE,
      description: DESCRIPTION,
      mainEntity: ITEM_LIST_ID,
      dateModified: toolsUpdated(),
    }),
    breadcrumbNode(PATH, trail),
    {
      '@type': 'ItemList',
      '@id': ITEM_LIST_ID,
      name: 'DevoraX free tools',
      numberOfItems: TOOLS.length,
      itemListElement: TOOLS.map((t, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: t.name,
        url: absoluteUrl(`/tools/${t.slug}`),
      })),
    },
  ];

  return (
    <>
      <JsonLd graph={graph} />
      <main id="main-content" className="min-h-screen bg-black pb-24 pt-28">
        <div className="mx-auto max-w-5xl px-6">
          <BreadcrumbTrail trail={trail} />
          <h1 className="text-4xl font-bold text-white md:text-5xl">Free tools</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-gray-400">
            Small, deterministic tools for founders and developers whose app was built with an AI
            builder or runs on Supabase. Each one runs entirely in your browser: nothing you type or
            paste is sent to DevoraX or stored, and the tools are masked from the site&apos;s session
            recordings. There is no sign-up, and every rule a tool applies is printed on its page so you can check its reasoning.
          </p>

          <div className="mt-14 grid gap-5 sm:grid-cols-2">
            {TOOLS.map((t) => (
              <Link
                key={t.slug}
                href={`/tools/${t.slug}`}
                className="group rounded-2xl border border-white/10 bg-[#0a0a0a] p-7 transition-all hover:border-teal-500/40"
              >
                <h2 className="text-xl font-bold text-white transition-colors group-hover:text-teal-400">{t.name}</h2>
                <p className="mt-3 text-sm leading-relaxed text-gray-400">{t.card}</p>
                <p className="mt-5 font-mono text-xs uppercase tracking-widest text-teal-500/70">
                  Free · runs in your browser
                </p>
              </Link>
            ))}
          </div>

          {checklists.length > 0 && (
            <section className="mt-20 max-w-3xl border-t border-white/5 pt-12">
              <h2 className="text-2xl font-bold text-white md:text-3xl">Prefer a checklist?</h2>
              <p className="mt-4 leading-relaxed text-gray-400">
                The tools above check one thing each. The checklists cover a whole launch, with a test
                for every item that you or a developer can run.
              </p>
              <ul className="mt-6 space-y-3">
                {checklists.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/insights/${c.slug}`}
                      className="font-medium text-teal-400 underline underline-offset-4 hover:text-teal-300"
                    >
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="max-w-3xl">
            <BookCallCta from="tools" />
          </div>
        </div>
      </main>
    </>
  );
}
