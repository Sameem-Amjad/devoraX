import Link from 'next/link';
import type { GuideInsight, GuideSection } from '@/data/insights';
import { labelForPath } from '@/lib/siteLinks';
import { Byline } from './byline';
import { CodeBlock } from './code-block';
import { DataTable } from './data-table';
import { InlineText, RichText, SmartLink } from './rich-text';

/**
 * Renders a guide (`kind: 'guide'` in data/insights.ts) as a SERVER component.
 *
 * Order: the answer first (summary_answer), who it is for, a contents list,
 * then the sections. Each section reads body → bullets → numbered steps → code
 * → table → callout → closing text, so a writer can't put a fix before the
 * explanation of why it is needed. The guide ends with "When to bring in an
 * engineer" (the matching service page, one link), what it does not cover, its
 * sources with the dates they were read, and what to read next.
 *
 * Every link is in the server HTML; the only client code is the copy button on
 * each code example.
 */

function Section({ s }: { s: GuideSection }) {
  return (
    <section id={s.id} aria-labelledby={`${s.id}-heading`} className="mt-14 scroll-mt-32">
      <h2 id={`${s.id}-heading`} className="text-2xl font-bold text-white md:text-3xl">
        {s.heading}
      </h2>
      <RichText text={s.body} />

      {s.bullets && s.bullets.length > 0 && (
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

      {s.steps && s.steps.length > 0 && (
        <ol className="mt-6 list-none space-y-5">
          {s.steps.map((step, i) => (
            <li
              key={step.heading}
              className="rounded-xl border border-white/10 bg-[#0a0a0a] p-5 [overflow-wrap:anywhere] md:p-6"
            >
              <h3 className="flex gap-3 text-lg font-semibold leading-snug text-white">
                <span aria-hidden="true" className="font-mono text-sm leading-7 text-teal-500/80">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.heading}
                </span>
              </h3>
              <RichText text={step.body} className="mt-3 leading-relaxed text-gray-400" />
              {step.code && <CodeBlock block={step.code} />}
            </li>
          ))}
        </ol>
      )}

      {s.code?.map((block) => <CodeBlock key={block.caption} block={block} />)}

      {s.table && <DataTable table={s.table} focusable />}

      {s.callout && (
        <aside
          className={
            s.callout.tone === 'warning'
              ? 'mt-6 rounded-xl border border-amber-400/30 bg-amber-400/[0.06] p-5'
              : 'mt-6 rounded-xl border border-teal-500/25 bg-teal-500/[0.05] p-5'
          }
        >
          <p
            className={
              s.callout.tone === 'warning'
                ? 'text-xs font-semibold uppercase tracking-widest text-amber-300'
                : 'text-xs font-semibold uppercase tracking-widest text-teal-400'
            }
          >
            {s.callout.tone === 'warning' ? 'Warning' : 'Note'}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-gray-300">
            <InlineText text={s.callout.text} />
          </p>
        </aside>
      )}

      {s.after && <RichText text={s.after} />}
    </section>
  );
}

function formatRead(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function GuideArticle({ guide }: { guide: GuideInsight }) {
  return (
    <article className="max-w-3xl">
      <Byline updated={guide.updated} kind="guide" />
      <p className="mt-8 text-xl leading-relaxed text-gray-200">
        <InlineText text={guide.summary_answer} />
      </p>
      <p className="mt-5 text-sm text-gray-400">
        <span className="font-semibold text-gray-300">Who this is for: </span>
        {guide.audience}
      </p>

      <nav aria-labelledby="contents-heading" className="mt-10 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
        <h2 id="contents-heading" className="text-xs font-semibold uppercase tracking-widest text-teal-400">
          On this page
        </h2>
        <ol className="mt-3 space-y-2 text-sm">
          {guide.sections.map((s, i) => (
            <li key={s.id} className="flex gap-3">
              <span aria-hidden="true" className="font-mono text-xs leading-6 text-gray-600">
                {String(i + 1).padStart(2, '0')}
              </span>
              <a href={`#${s.id}`} className="leading-6 text-gray-300 underline-offset-4 hover:text-teal-300 hover:underline">
                {s.heading}
              </a>
            </li>
          ))}
          <li className="flex gap-3">
            <span aria-hidden="true" className="font-mono text-xs leading-6 text-gray-600">
              {String(guide.sections.length + 1).padStart(2, '0')}
            </span>
            <a href="#get-help" className="leading-6 text-gray-300 underline-offset-4 hover:text-teal-300 hover:underline">
              {guide.get_help.heading}
            </a>
          </li>
        </ol>
      </nav>

      {guide.sections.map((s) => (
        <Section key={s.id} s={s} />
      ))}

      <section
        id="get-help"
        aria-labelledby="get-help-heading"
        className="mt-16 scroll-mt-32 rounded-2xl border border-teal-500/30 bg-gradient-to-b from-teal-500/[0.07] to-transparent p-6 md:p-8"
      >
        <h2 id="get-help-heading" className="text-2xl font-bold text-white">
          {guide.get_help.heading}
        </h2>
        <RichText text={guide.get_help.body} className="mt-4 leading-relaxed text-gray-300" />
        <p className="mt-6">
          <SmartLink
            href={guide.get_help.href}
            className="inline-flex items-center gap-2 font-semibold text-teal-300 underline underline-offset-4 hover:text-teal-200"
          >
            {guide.get_help.label}
            <span aria-hidden="true">→</span>
          </SmartLink>
        </p>
      </section>

      {guide.limitations.length > 0 && (
        <section className="mt-14" aria-labelledby="not-covered-heading">
          <h2 id="not-covered-heading" className="text-2xl font-bold text-white md:text-3xl">
            What this guide does not cover
          </h2>
          <ul className="mt-5 space-y-3">
            {guide.limitations.map((l) => (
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

      <section className="mt-14" aria-labelledby="sources-heading">
        <h2 id="sources-heading" className="text-2xl font-bold text-white md:text-3xl">
          Sources
        </h2>
        <p className="mt-3 text-sm text-gray-500">
          Platform documentation changes. Each source shows the date it was read for this guide.
        </p>
        <ol className="mt-5 space-y-3 text-sm">
          {guide.sources.map((src) => (
            <li key={src.url} className="leading-relaxed text-gray-400 [overflow-wrap:anywhere]">
              <SmartLink href={src.url}>{src.label}</SmartLink>
              <span className="text-gray-600"> · read {formatRead(src.read)}</span>
            </li>
          ))}
        </ol>
      </section>

      {guide.related.length > 0 && (
        <nav aria-labelledby="read-next" className="mt-16 border-t border-white/5 pt-10">
          <h2 id="read-next" className="text-xl font-bold text-white">
            Read next
          </h2>
          <ul className="mt-6 space-y-4">
            {guide.related.map((path) => (
              <li key={path}>
                <Link
                  href={path}
                  className="font-medium text-teal-400 underline underline-offset-4 hover:text-teal-300"
                >
                  {labelForPath(path)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </article>
  );
}
