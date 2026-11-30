'use client';

import Link from 'next/link';
import { useId, useMemo, useState } from 'react';
import { OFFER_LADDER } from '@/data/offer';
import { CopyButton } from '@/components/ui/copyButton';
import {
  WEIGHT_LABEL,
  applicable,
  grade,
  type Answer,
  type Context,
  type Graded,
  type PlayAccount,
  type Stores,
  type Weight,
} from './checks';

/**
 * The store readiness self-check. Answers stay in this component's state:
 * they are not sent to DevoraX or stored, and the widget is masked from Clarity's
 * session recordings. No analytics event is sent either, so the privacy page
 * needs no new entry: the site's page-view counting is all that applies.
 */

const CHECKLIST = '/insights/vibe-coded-app-security-checklist';
const LAUNCH = OFFER_LADDER.find((s) => s.id === 'launch');

const DEFAULT_CONTEXT: Context = {
  stores: 'both',
  build: 'wrapped',
  accounts: true,
  digital: false,
  social: false,
  company: false,
  playAccount: 'personal-new',
};

const WEIGHT_ORDER: Weight[] = ['blocker', 'risk', 'timing'];
const WEIGHT_STYLE: Record<Weight, string> = {
  blocker: 'border-red-400/40 bg-red-500/10 text-red-200',
  risk: 'border-amber-300/40 bg-amber-400/10 text-amber-100',
  timing: 'border-sky-300/30 bg-sky-400/10 text-sky-100',
};

type Option<T extends string> = { value: T; label: string };

function Choice<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold text-gray-200">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={`cursor-pointer rounded-lg border px-3 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-teal-400 ${
              value === o.value
                ? 'border-teal-400/60 bg-teal-500/15 text-teal-100'
                : 'border-white/10 text-gray-300 hover:border-white/25'
            }`}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const YES_NO: Option<'yes' | 'no'>[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];

function asText(items: Graded[], ready: number, total: number): string {
  const lines = [
    'App Store and Google Play readiness self-check (thedevorax.tech/tools/app-store-readiness-check)',
    `${ready} of ${total} checks ready`,
    '',
  ];
  for (const w of WEIGHT_ORDER) {
    const todo = items.filter((g) => g.status === 'todo' && g.check.weight === w);
    if (!todo.length) continue;
    lines.push(`${WEIGHT_LABEL[w]}:`);
    for (const g of todo) lines.push(`- [${g.check.store}] ${g.check.question}`, `  ${g.check.ifNo}`);
    lines.push('');
  }
  const unknown = items.filter((g) => g.status === 'unknown');
  if (unknown.length) {
    lines.push('Not checked yet:');
    for (const g of unknown) lines.push(`- [${g.check.store}] ${g.check.question}`);
  }
  return lines.join('\n');
}

export function StoreReadinessCheck() {
  const uid = useId();
  const [ctx, setCtx] = useState<Context>(DEFAULT_CONTEXT);
  const [answers, setAnswers] = useState<Record<string, Answer | undefined>>({});

  const set = <K extends keyof Context>(key: K, value: Context[K]) => setCtx((c) => ({ ...c, [key]: value }));
  const checks = useMemo(() => applicable(ctx), [ctx]);
  const result = useMemo(() => grade(ctx, answers), [ctx, answers]);
  const answered = result.graded.filter((g) => g.answer).length;
  const text = useMemo(() => asText(result.graded, result.ready, result.total), [result]);

  const showsAndroid = ctx.stores !== 'ios';

  return (
    // data-clarity-mask: keeps the visitor's answers out of session recordings.
    <div className="space-y-8" data-clarity-mask="true">
      <section aria-labelledby={`${uid}-about`} className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-5 md:p-7">
        <h2 id={`${uid}-about`} className="text-xl font-bold text-white">
          <span className="mr-2 font-mono text-sm text-teal-500/80">01</span>
          About your app
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-gray-400">
          These answers decide which checks apply. Change one and the list below changes with it.
        </p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Choice<Stores>
            legend="Which stores?"
            name={`${uid}-stores`}
            value={ctx.stores}
            onChange={(v) => set('stores', v)}
            options={[
              { value: 'ios', label: 'App Store' },
              { value: 'android', label: 'Google Play' },
              { value: 'both', label: 'Both' },
            ]}
          />
          <Choice<'wrapped' | 'native'>
            legend="How is the app built?"
            name={`${uid}-build`}
            value={ctx.build}
            onChange={(v) => set('build', v)}
            options={[
              { value: 'wrapped', label: 'My website in an app shell' },
              { value: 'native', label: 'Native, React Native or Flutter' },
            ]}
          />
          <Choice<'yes' | 'no'>
            legend="Can people create an account?"
            name={`${uid}-accounts`}
            value={ctx.accounts ? 'yes' : 'no'}
            onChange={(v) => set('accounts', v === 'yes')}
            options={YES_NO}
          />
          <Choice<'yes' | 'no'>
            legend="Does the app sell subscriptions or digital features?"
            name={`${uid}-digital`}
            value={ctx.digital ? 'yes' : 'no'}
            onChange={(v) => set('digital', v === 'yes')}
            options={YES_NO}
          />
          <Choice<'yes' | 'no'>
            legend="Does sign-in offer Google, Facebook or another social login?"
            name={`${uid}-social`}
            value={ctx.social ? 'yes' : 'no'}
            onChange={(v) => set('social', v === 'yes')}
            options={YES_NO}
          />
          <Choice<'yes' | 'no'>
            legend="Publishing under a company name?"
            name={`${uid}-company`}
            value={ctx.company ? 'yes' : 'no'}
            onChange={(v) => set('company', v === 'yes')}
            options={YES_NO}
          />
          {showsAndroid && (
            <div className="md:col-span-2">
              <Choice<PlayAccount>
                legend="Your Google Play developer account"
                name={`${uid}-play`}
                value={ctx.playAccount}
                onChange={(v) => set('playAccount', v)}
                options={[
                  { value: 'personal-new', label: 'Personal, created after 13 Nov 2023' },
                  { value: 'personal-old', label: 'Personal, created earlier' },
                  { value: 'organisation', label: 'Organisation' },
                  { value: 'none', label: 'Not created yet' },
                ]}
              />
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby={`${uid}-checks`} className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-5 md:p-7">
        <h2 id={`${uid}-checks`} className="text-xl font-bold text-white">
          <span className="mr-2 font-mono text-sm text-teal-500/80">02</span>
          {checks.length} checks for your app
        </h2>
        <ol className="mt-6 space-y-4">
          {checks.map((c, i) => {
            const answer = answers[c.id];
            return (
              <li key={c.id} className="rounded-xl border border-white/10 bg-black/40 p-4 md:p-5">
                <fieldset>
                  <legend className="font-medium leading-snug text-white">
                    <span className="mr-2 font-mono text-xs text-gray-500">{String(i + 1).padStart(2, '0')}</span>
                    {c.question}
                  </legend>
                  <p className="mt-2 text-sm leading-relaxed text-gray-400">{c.hint}</p>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-gray-500">
                    {c.store} · {WEIGHT_LABEL[c.weight]}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(
                      [
                        ['yes', 'Yes'],
                        ['no', 'No'],
                        ['unsure', 'Not sure'],
                      ] as const
                    ).map(([value, label]) => (
                      <label
                        key={value}
                        className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-teal-400 ${
                          answer === value
                            ? value === 'yes'
                              ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100'
                              : value === 'no'
                                ? 'border-red-400/50 bg-red-500/10 text-red-100'
                                : 'border-sky-300/50 bg-sky-400/10 text-sky-100'
                            : 'border-white/10 text-gray-300 hover:border-white/25'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`${uid}-${c.id}`}
                          value={value}
                          checked={answer === value}
                          onChange={() => setAnswers((a) => ({ ...a, [c.id]: value }))}
                          className="sr-only"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </li>
            );
          })}
        </ol>
      </section>

      <section
        aria-labelledby={`${uid}-result`}
        aria-live="polite"
        className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 md:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id={`${uid}-result`} className="text-xl font-bold text-white">
              <span className="mr-2 font-mono text-sm text-teal-500/80">03</span>
              Your launch list
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              {answered === 0
                ? 'Answer the checks above and your list builds here.'
                : `${result.ready} of ${result.total} ready. ${result.unknown} still to check.`}
            </p>
          </div>
          {answered > 0 && <CopyButton text={text} label="Copy your launch list as text" />}
        </div>

        {answered > 0 && (
          <>
            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-emerald-400/25 bg-[#0a0a0a] p-4">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-gray-400">Ready</dt>
                <dd className="mt-1 text-3xl font-bold text-white">{result.ready}</dd>
              </div>
              {WEIGHT_ORDER.map((w) => (
                <div key={w} className="rounded-xl border border-white/10 bg-[#0a0a0a] p-4">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-gray-400">{WEIGHT_LABEL[w]}</dt>
                  <dd className="mt-1 text-3xl font-bold text-white">{result.todo[w]}</dd>
                </div>
              ))}
            </dl>

            {WEIGHT_ORDER.map((w) => {
              const todo = result.graded.filter((g) => g.status === 'todo' && g.check.weight === w);
              if (!todo.length) return null;
              return (
                <div key={w} className="mt-8">
                  <h3 className="text-lg font-bold text-white">{WEIGHT_LABEL[w]}</h3>
                  <ul className="mt-3 space-y-3">
                    {todo.map((g) => (
                      <li key={g.check.id} className={`rounded-xl border p-4 ${WEIGHT_STYLE[w]}`}>
                        <p className="font-semibold leading-snug">{g.check.question}</p>
                        <p className="mt-2 text-sm leading-relaxed opacity-90">{g.check.ifNo}</p>
                        <a
                          href={g.check.href ?? `${CHECKLIST}#item-${g.check.item}`}
                          className="mt-2 inline-block text-sm text-teal-300 underline underline-offset-4 hover:text-teal-200"
                        >
                          How to test it, step by step
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            {result.unknown > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-bold text-white">Not checked yet</h3>
                <ul className="mt-3 space-y-2">
                  {result.graded
                    .filter((g) => g.status === 'unknown')
                    .map((g) => (
                      <li key={g.check.id} className="text-sm leading-relaxed text-gray-400">
                        {g.check.question}{' '}
                        <a
                          href={g.check.href ?? `${CHECKLIST}#item-${g.check.item}`}
                          className="text-teal-400 underline underline-offset-4 hover:text-teal-300"
                        >
                          How to check
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            <p className="mt-8 text-sm leading-relaxed text-gray-500">
              A full list of yes answers means the app clears these checks as you described it. It does not mean
              a store will approve it: Apple and Google decide approval, and review covers more than this list.
            </p>

            {(result.todo.blocker > 0 || result.todo.risk > 0) && LAUNCH && (
              <div className="mt-6 rounded-xl border border-teal-500/30 bg-teal-500/[0.06] p-5">
                <p className="font-semibold text-white">Prefer to hand the list over?</p>
                <p className="mt-2 text-sm leading-relaxed text-gray-300">{LAUNCH.body}</p>
                <p className="mt-2 text-sm text-gray-400">{LAUNCH.price}.</p>
                <Link
                  href="/solutions/lovable-app-to-app-store"
                  className="mt-3 inline-block font-semibold text-teal-300 underline underline-offset-4 hover:text-teal-200"
                >
                  Lovable App to the App Store
                </Link>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
