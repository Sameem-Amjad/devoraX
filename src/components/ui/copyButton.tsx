'use client';

import { useState } from 'react';

/**
 * Copies a code example to the clipboard. The code itself is server-rendered
 * in the <pre> beside it, so the page reads the same without JavaScript; this
 * button is the only part that needs the browser.
 */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be refused (permissions, an insecure context).
      // The code stays selectable, so there is nothing else to do.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className="rounded-md border border-white/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-gray-400 transition-colors hover:border-teal-500/40 hover:text-teal-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400"
    >
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}
