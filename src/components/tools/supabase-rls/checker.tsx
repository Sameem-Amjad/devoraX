'use client';

import { useId, useMemo, useRef, useState } from 'react';
import { CopyButton } from '@/components/ui/copyButton';
import { analyze, parseReport, RULES, SEVERITY_ORDER, type Analysis, type Finding, type Severity } from './analyze';
import { EXAMPLE_REPORT } from './example';
import { RLS_CHECK_SQL } from './query';

/**
 * The Supabase RLS checker. Everything happens in this component: the pasted
 * text is parsed and analysed in memory and never leaves the browser. No
 * analytics event is sent, so the privacy page needs no new entry.
 */

const SEVERITY_STYLE: Record<Severity, { label: string; chip: string; border: string }> = {
  critical: { label: 'Critical', chip: 'bg-red-500/15 text-red-300 border-red-400/40', border: 'border-red-400/30' },
  high: { label: 'High', chip: 'bg-amber-400/15 text-amber-200 border-amber-300/40', border: 'border-amber-300/25' },
  review: { label: 'Review', chip: 'bg-sky-400/10 text-sky-200 border-sky-300/30', border: 'border-white/10' },
  info: { label: 'Info', chip: 'bg-white/5 text-gray-300 border-white/15', border: 'border-white/10' },
};

const SEVERITY_MEANING: Record<Severity, string> = {
  critical: 'Data can be read or changed by people who should not be able to. Fix before anyone else uses the app.',
  high: 'A real gap that someone can use once they know where to look. Fix before launch.',
  review: 'Fine in some apps and a leak in others. Decide for each one whether it is meant to be that way.',
  info: 'Not a hole. Worth knowing, and sometimes the reason the app misbehaves.',
};

function asText(result: Analysis): string {
  const lines = [
    'Supabase RLS check (thedevorax.tech/tools/supabase-rls-checker)',
    `Scanned: ${result.scanned.tables} tables, ${result.scanned.views} views, ${result.scanned.policies} policies, ${result.scanned.functions} functions, ${result.scanned.buckets} buckets`,
    `Findings: ${SEVERITY_ORDER.map((s) => `${result.counts[s]} ${s}`).join(', ')}`,
    '',
  ];
  for (const f of result.findings) {
    lines.push(`[${f.severity.toUpperCase()}] ${f.title}`, f.detail);
    if (f.fix) lines.push('', f.fix);
    lines.push('', '---', '');
  }
  return lines.join('\n');
}

function download(text: string) {
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'supabase-rls-check.md';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function FindingCard({ f }: { f: Finding }) {
  const style = SEVERITY_STYLE[f.severity];
  return (
    <li className={`rounded-xl border ${style.border} bg-[#0a0a0a] p-5 [overflow-wrap:anywhere]`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-md border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider ${style.chip}`}>
          {style.label}
        </span>
        <span className="font-mono text-xs text-gray-400">{f.target}</span>
      </div>
      <h4 className="mt-3 font-semibold leading-snug text-white">{f.title}</h4>
      <p className="mt-2 text-sm leading-relaxed text-gray-400">{f.detail}</p>
      {f.fix && (
        <details className="group mt-4">
          <summary className="cursor-pointer text-sm font-medium text-teal-400 hover:text-teal-300">
            Show a fix to start from
          </summary>
          <div className="mt-3 overflow-hidden rounded-lg border border-white/10 bg-black">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-teal-400/80">SQL</span>
              <CopyButton text={f.fix} label={`Copy the fix for: ${f.title}`} />
            </div>
            <pre tabIndex={0} className="overflow-x-auto p-3 text-[12.5px] leading-relaxed text-gray-200">
              <code className="font-mono">{f.fix}</code>
            </pre>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-gray-400">
            Read it before running it. Placeholders look like &lt;owner_column&gt;, and a change to a live
            database is best tried on a branch or a copy first.
          </p>
        </details>
      )}
    </li>
  );
}

export function SupabaseRlsChecker() {
  const inputId = useId();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Analysis | null>(null);
  const [isExample, setIsExample] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const text = useMemo(() => (result ? asText(result) : ''), [result]);

  function show(analysis: Analysis, example: boolean) {
    setResult(analysis);
    setIsExample(example);
    setError(null);
    window.requestAnimationFrame(() => resultsRef.current?.focus());
  }

  function run() {
    const parsed = parseReport(input);
    if (parsed.error || !parsed.report) {
      setResult(null);
      setError(parsed.error ?? 'Could not read that.');
      return;
    }
    show(analyze(parsed.report), false);
  }

  return (
    // data-clarity-mask: the results re-render the pasted report (table,
    // policy and function names) as page text, which a session recording
    // would otherwise capture. Masked like the booking dialog.
    <div className="space-y-8" data-clarity-mask="true">
      <section aria-labelledby="step-1" className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-5 md:p-7">
        <h2 id="step-1" className="text-xl font-bold text-white">
          <span className="mr-2 font-mono text-sm text-teal-500/80">01</span>
          Run this query in your Supabase SQL editor
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-gray-400">
          In your Supabase dashboard open SQL Editor, start a new query, paste this and press Run. It reads
          only the database&apos;s own description of itself (table settings, policies, grants, function settings
          and bucket flags), never the rows in your tables, and it changes nothing.
        </p>
        <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-[#050505]">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-4 py-2.5">
            <span className="text-sm text-gray-300">Read-only check query</span>
            <CopyButton text={RLS_CHECK_SQL} label="Copy the check query" />
          </div>
          <pre tabIndex={0} className="max-h-72 overflow-auto p-4 text-[12.5px] leading-relaxed text-gray-200">
            <code className="font-mono">{RLS_CHECK_SQL}</code>
          </pre>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-gray-400">
          It checks the public schema. If your API exposes other schemas (Settings, then Data API), add them to
          the list on the query&apos;s fifth line.
        </p>
      </section>

      <section aria-labelledby="step-2" className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-5 md:p-7">
        <h2 id="step-2" className="text-xl font-bold text-white">
          <span className="mr-2 font-mono text-sm text-teal-500/80">02</span>
          Paste the result here
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-gray-400">
          The query returns one row with one value, in a column called report. Click that value, copy all of
          it, and paste it below. It is checked in this browser tab and is not sent to DevoraX or saved.
        </p>
        <label htmlFor={inputId} className="sr-only">
          Query result (JSON)
        </label>
        <textarea
          id={inputId}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          rows={7}
          placeholder='{"tool": "devorax-supabase-rls-check", "version": 1, "relations": [ ... ] }'
          className="mt-5 w-full resize-y rounded-xl border border-white/10 bg-black p-4 font-mono text-[13px] leading-relaxed text-gray-200 placeholder:text-gray-400 focus:border-teal-500/50 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
        />
        {error && (
          <p role="alert" className="mt-3 text-sm text-amber-300">
            {error}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={run}
            className="rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-6 py-3 font-bold text-black transition-all hover:shadow-[0_0_30px_rgba(45,212,191,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
          >
            Check my database
          </button>
          <button
            type="button"
            onClick={() => {
              setInput('');
              show(analyze(EXAMPLE_REPORT), true);
            }}
            className="rounded-xl border border-white/15 px-6 py-3 font-semibold text-gray-200 transition-colors hover:border-teal-500/40 hover:text-teal-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
          >
            Try it with example data
          </button>
        </div>
      </section>

      <div ref={resultsRef} tabIndex={-1} aria-live="polite" className="outline-none">
        {result && (
          <section aria-labelledby="results-heading" className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 md:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 id="results-heading" className="text-xl font-bold text-white">
                  <span className="mr-2 font-mono text-sm text-teal-500/80">03</span>
                  {isExample ? 'Results for the example database' : 'Your results'}
                </h2>
                <p className="mt-2 text-sm text-gray-400">
                  Scanned {result.scanned.tables} tables, {result.scanned.views} views, {result.scanned.policies}{' '}
                  policies, {result.scanned.functions} functions and {result.scanned.buckets} buckets.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <CopyButton text={text} label="Copy the results as text" />
                <button
                  type="button"
                  onClick={() => download(text)}
                  className="rounded-md border border-white/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-gray-400 transition-colors hover:border-teal-500/40 hover:text-teal-300"
                >
                  Download .md
                </button>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {SEVERITY_ORDER.map((s) => (
                <div key={s} className={`rounded-xl border ${SEVERITY_STYLE[s].border} bg-[#0a0a0a] p-4`}>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-gray-400">{SEVERITY_STYLE[s].label}</dt>
                  <dd className="mt-1 text-3xl font-bold text-white">{result.counts[s]}</dd>
                </div>
              ))}
            </dl>

            {result.findings.length === 0 ? (
              <p className="mt-6 leading-relaxed text-gray-300">
                None of the rules on this page matched. That is a good sign, not a clean bill of health: these rules
                read policy settings, not whether each policy&apos;s condition matches what your app means. The
                checklist linked below covers the rest.
              </p>
            ) : (
              SEVERITY_ORDER.filter((s) => result.counts[s] > 0).map((s) => (
                <div key={s} className="mt-8">
                  <h3 className="text-lg font-bold text-white">
                    {SEVERITY_STYLE[s].label} ({result.counts[s]})
                  </h3>
                  <p className="mt-1 text-sm text-gray-400">{SEVERITY_MEANING[s]}</p>
                  <ul className="mt-4 space-y-3">
                    {result.findings
                      .filter((f) => f.severity === s)
                      .map((f, i) => (
                        <FindingCard key={`${f.rule}-${f.target}-${i}`} f={f} />
                      ))}
                  </ul>
                </div>
              ))
            )}
          </section>
        )}
      </div>

      <details className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-5 md:p-7">
        <summary className="cursor-pointer text-lg font-bold text-white">Every rule this tool applies ({RULES.length})</summary>
        <ul className="mt-5 space-y-3">
          {RULES.map((r) => (
            <li key={r.id} className="flex gap-3 text-sm leading-relaxed text-gray-400 [overflow-wrap:anywhere]">
              <span className={`h-fit shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${SEVERITY_STYLE[r.severity].chip}`}>
                {SEVERITY_STYLE[r.severity].label}
              </span>
              <span className="min-w-0">
                {r.text}
                {r.lint && (
                  <span className="mt-1 block break-all font-mono text-[11px] text-gray-400">Supabase linter: {r.lint}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
