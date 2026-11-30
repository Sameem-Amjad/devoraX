import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TOOLS, getTool } from '@/data/tools';
import { TOOL_COMPONENTS } from '@/components/tools/registry';
import { BreadcrumbTrail } from '@/components/seo/breadcrumb-trail';
import { Byline } from '@/components/seo/byline';
import { BookCallCta } from '@/components/seo/book-call-cta';
import { InlineText, RichText, SmartLink } from '@/components/seo/rich-text';
import { JsonLd } from '@/components/seo/structured-data';
import { ORG_REF, absoluteUrl, breadcrumbNode, pageMetadata, webPageNode } from '@/lib/seo';
import { labelForPath } from '@/lib/siteLinks';

/** Static: a tool's page is its data plus a client component; nothing is fetched. */
export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return { title: 'Tool Not Found', robots: { index: false, follow: false } };
  return pageMetadata({ title: tool.title, description: tool.meta_description, path: `/tools/${tool.slug}` });
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  const Widget = TOOL_COMPONENTS[slug];
  if (!tool || !Widget) return notFound();

  const path = `/tools/${tool.slug}`;
  const url = absoluteUrl(path);
  const appId = `${url}#app`;
  const trail = [
    { name: 'Free tools', path: '/tools' },
    { name: tool.name, path },
  ];

  const graph = [
    webPageNode({
      path,
      name: tool.h1,
      description: tool.meta_description,
      mainEntity: appId,
      datePublished: tool.published,
      dateModified: tool.updated,
      reviewedOn: tool.updated,
    }),
    breadcrumbNode(path, trail),
    {
      // A tool that runs in the page, free: what the page shows, nothing more.
      // No rating or review markup: there are none to describe.
      '@type': 'WebApplication',
      '@id': appId,
      name: tool.name,
      description: tool.summary.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, '$1'),
      url,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any (runs in the browser)',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
      creator: ORG_REF,
      publisher: ORG_REF,
      datePublished: tool.published,
      dateModified: tool.updated,
      inLanguage: 'en-US',
    },
  ];

  return (
    <>
      <JsonLd graph={graph} />
      <main id="main-content" className="min-h-screen bg-black pb-24 pt-28">
        <div className="mx-auto max-w-5xl px-6">
          <BreadcrumbTrail trail={trail} />
          <h1 className="max-w-3xl text-4xl font-bold leading-tight text-white md:text-5xl">{tool.h1}</h1>
          <div className="mt-10 max-w-3xl">
            <Byline updated={tool.updated} kind="free tool" />
            <p className="mt-8 text-xl leading-relaxed text-gray-200">
              <InlineText text={tool.summary} />
            </p>
          </div>

          <div className="mt-10">
            <Widget />
          </div>

          <div className="max-w-3xl">
            {tool.sections.map((s) => (
              <section key={s.id} id={s.id} className="mt-14 scroll-mt-32">
                <h2 className="text-2xl font-bold text-white md:text-3xl">{s.heading}</h2>
                <RichText text={s.body} />
                {s.bullets && (
                  <ul className="mt-5 space-y-3">
                    {s.bullets.map((b) => (
                      <li key={b} className="flex gap-3 text-gray-400">
                        <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                        <span className="leading-relaxed">
                          <InlineText text={b} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <section
              id="get-help"
              className="mt-16 scroll-mt-32 rounded-2xl border border-teal-500/30 bg-gradient-to-b from-teal-500/[0.07] to-transparent p-6 md:p-8"
            >
              <h2 className="text-2xl font-bold text-white">{tool.get_help.heading}</h2>
              <RichText text={tool.get_help.body} className="mt-4 leading-relaxed text-gray-300" />
              <p className="mt-6">
                <SmartLink
                  href={tool.get_help.href}
                  className="inline-flex items-center gap-2 font-semibold text-teal-300 underline underline-offset-4 hover:text-teal-200"
                >
                  {tool.get_help.label}
                  <span aria-hidden="true">→</span>
                </SmartLink>
              </p>
            </section>

            {tool.limitations.length > 0 && (
              <section className="mt-14">
                <h2 className="text-2xl font-bold text-white md:text-3xl">What this tool cannot tell you</h2>
                <ul className="mt-5 space-y-3">
                  {tool.limitations.map((l) => (
                    <li key={l} className="flex gap-3 text-gray-400">
                      <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-600" />
                      <span className="leading-relaxed">
                        <InlineText text={l} />
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {tool.related.length > 0 && (
              <nav aria-labelledby="read-next" className="mt-16 border-t border-white/5 pt-10">
                <h2 id="read-next" className="text-xl font-bold text-white">
                  Read next
                </h2>
                <ul className="mt-6 space-y-4">
                  {tool.related.map((p) => (
                    <li key={p}>
                      <Link href={p} className="font-medium text-teal-400 underline underline-offset-4 hover:text-teal-300">
                        {labelForPath(p)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <BookCallCta from={`tool-${tool.slug}`} />
          </div>
        </div>
      </main>
    </>
  );
}
