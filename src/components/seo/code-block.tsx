import type { GuideCode } from '@/data/insights';
import { CopyButton } from '@/components/ui/copyButton';

const LANG_LABEL: Record<GuideCode['lang'], string> = {
  sql: 'SQL',
  ts: 'TypeScript',
  tsx: 'TSX',
  js: 'JavaScript',
  bash: 'Shell',
  json: 'JSON',
  text: 'Text',
  toml: 'TOML',
  yaml: 'YAML',
  xml: 'XML',
  swift: 'Swift',
  kotlin: 'Kotlin',
  dart: 'Dart',
  http: 'HTTP',
  env: '.env',
};

/**
 * A guide's code example as a server-rendered figure: the caption says what it
 * is, the <pre> scrolls sideways in its own box (a long SQL line must not push
 * a 320px page wide), and tabIndex lets a keyboard user scroll it. No syntax
 * highlighting library: it would add weight to every guide for colour alone.
 */
export function CodeBlock({ block }: { block: GuideCode }) {
  return (
    <figure className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#050505]">
      <figcaption className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] px-4 py-2.5">
        <span className="min-w-0 text-sm leading-snug text-gray-300">
          {block.caption}
          {block.filename && (
            <span className="ml-2 break-all font-mono text-xs text-gray-500">{block.filename}</span>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-teal-500/70">
            {LANG_LABEL[block.lang]}
          </span>
          <CopyButton text={block.code} label={`Copy the ${LANG_LABEL[block.lang]} example: ${block.caption}`} />
        </span>
      </figcaption>
      <pre
        tabIndex={0}
        className="overflow-x-auto p-4 text-[13px] leading-relaxed text-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400"
      >
        <code className="font-mono">{block.code}</code>
      </pre>
    </figure>
  );
}
