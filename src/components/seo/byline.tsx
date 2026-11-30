/**
 * Visible attribution for long-form pages.
 *
 * The case studies, service pages and research articles carried no visible
 * author, no visible date and no statement of who produced the analysis — while
 * the Article structured data on the same pages asserted an author, a publisher
 * and a `dateModified`. Structured data is supposed to describe what is on the
 * page; when the page shows none of it, the markup is the only place those claims
 * exist, and a human assessor sees an unsigned, undated document.
 *
 * Everything here is checkable: the author is the organisation that publishes the
 * page, the date comes from the same value the sitemap and the Article schema
 * use, and the reviewer link goes to the real profile. It no longer says "the
 * DevoraX engineering team" (DevoraX is two people) or "our own delivery record"
 * (much of the portfolio is work Sameem did as an employee of other companies).
 */
import Link from 'next/link';

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  // UTC, because the dates are UTC midnights: formatted in a timezone west of
  // UTC (a build server in the Americas) they would show the day before.
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function Byline({
  updated,
  kind = 'analysis',
}: {
  /** ISO date string — the same value the page's structured data reports. */
  updated: string;
  kind?: string;
}) {
  const date = formatDate(updated);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/5 pb-6 text-sm text-gray-400">
      <span>
        Written by{' '}
        <Link
          href="/team"
          className="text-gray-300 underline underline-offset-4 hover:text-teal-400"
        >
          DevoraX
        </Link>
      </span>
      <span aria-hidden="true">·</span>
      <span>
        Reviewed by{' '}
        <Link
          href="/team"
          className="text-gray-300 underline underline-offset-4 hover:text-teal-400"
        >
          Sameem Amjad, Founder & Lead Architect Engineer
        </Link>
      </span>
      {date && (
        <>
          <span aria-hidden="true">·</span>
          <span>
            Last updated <time dateTime={updated.slice(0, 10)}>{date}</time>
          </span>
        </>
      )}
      <span aria-hidden="true">·</span>
      {/* A checklist or a guide is written from platform documentation, not
          from the portfolio, so it must not claim project records as its basis. */}
      <span className="text-gray-400">
        {kind === 'checklist' || kind === 'guide' || kind === 'free tool'
          ? `Based on public sources and platform documentation (${kind})`
          : `Based on project records and public sources (${kind})`}
      </span>
    </div>
  );
}
