"use client";

/* The floating "chat on WhatsApp" button, on every page. Ported from
 * Sameem's portfolio (Sameem-Amjad-3D, src/components/WhatsAppButton.jsx),
 * same number, same look.
 *
 * WhatsApp green rather than the site's teal: the colour is most of what makes
 * the button recognisable at a glance, and a lead who has to work out what the
 * round thing in the corner is will not tap it. Dark glyph and label, not
 * WhatsApp's usual white: white on #25D366 is 1.98:1, under both WCAG
 * minimums; near-black is about 10:1.
 *
 * The link in the server's HTML carries the generic message, so it works
 * before JavaScript runs and hydration has nothing to reconcile. The click
 * swaps in the page the visitor is on, read from the address bar at that
 * moment. Reading it during render instead would give the prerendered
 * not-found page's own path, not the bad address it is served for.
 *
 * The entrance is a CSS keyframe (.wa-float in globals.css), not Framer
 * Motion, for the same reason: an `initial` state would ship the button
 * invisible until hydration. globals.css also hides it in the admin, whose
 * toasts use this corner, and while the privacy banner is open, which would
 * otherwise sit on top of it.
 *
 * The label only unfolds on screens with a mouse or trackpad; on a phone the
 * glyph alone is the convention, and a pill would cover content. */

import { whatsappHref } from "@/data/brand";
import { track } from "@/lib/analytics";

/** WhatsApp's glyph. lucide-react has no brand icons. */
function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className}>
      <path
        fill="currentColor"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"
      />
    </svg>
  );
}

/* Unfolds on hover or keyboard focus, and only where hover exists. */
const LABEL_OPEN =
  "[@media(hover:hover)]:group-hover:ml-2.5 [@media(hover:hover)]:group-hover:max-w-[12rem] [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:ml-2.5 [@media(hover:hover)]:group-focus-visible:max-w-[12rem] [@media(hover:hover)]:group-focus-visible:opacity-100";

export function WhatsAppButton() {
  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with DevoraX on WhatsApp"
      onClick={(e) => {
        const page_path = window.location.pathname;
        e.currentTarget.href = whatsappHref(page_path);
        track("whatsapp_click", { placement: "floating", page_path });
      }}
      className="wa-float group fixed bottom-5 right-5 z-40 flex h-14 items-center rounded-full bg-[#25D366] px-4 text-ink shadow-[0_12px_40px_-10px_rgba(37,211,102,0.65)] transition-[box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_48px_-10px_rgba(37,211,102,0.8)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366] motion-reduce:hover:translate-y-0 sm:bottom-6 sm:right-6"
    >
      <WhatsAppGlyph className="h-6 w-6 shrink-0" />
      <span
        className={`max-w-0 overflow-hidden whitespace-nowrap font-mono text-[12px] font-semibold uppercase tracking-wider opacity-0 transition-all duration-300 ${LABEL_OPEN}`}
      >
        Chat on WhatsApp
      </span>
    </a>
  );
}
