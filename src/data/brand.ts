/**
 * Brand facts: the one place that says who DevoraX is.
 *
 * Search engines and AI assistants reconcile what they know about a company
 * across every page and profile that describes it, and inconsistent sources
 * produce wrong answers. The footer had already drifted: it still described a
 * general software studio building "mobile apps, AI and full-stack web
 * platforms, and cloud infrastructure" a week after the positioning moved to
 * finishing stuck apps. Everything that states a brand fact now reads it from
 * here: the Organization schema in the root layout, the footer, llms.txt, and
 * the /about and /press pages. A directory profile (LinkedIn, Clutch, Fiverr)
 * should copy these lines word for word.
 *
 * Only facts already published and checkable: the founding year Sameem
 * confirmed on 9 Oct 2026, the two people on /team, "Pakistan · Remote" and the
 * client countries from the founder section, the call hours on /contact, and
 * the public Fiverr record.
 *
 * BRAND_FACTS is a plain literal so scripts/content-audit.mjs can read it
 * without compiling TypeScript.
 */

export const SITE_URL = 'https://thedevorax.tech';

/**
 * The entity statement. Use it verbatim wherever the company is described in a
 * sentence; do not paraphrase it per page. public/manifest.json carries a copy
 * as its description, and scripts/content-audit.mjs fails if the two differ.
 *
 * Process words, not an outcome (owner decision of 7 Nov 2026): it used to
 * promise the store's approval itself, which nobody can promise because the
 * stores decide. It now says what DevoraX does: prepares and submits the apps.
 */
export const ENTITY_STATEMENT =
  'DevoraX is a two-person software studio, founded in 2022 and based in Pakistan, that finishes and ships stuck apps for founders: payments that work, and real iOS and Android apps, prepared and submitted to the App Store and Google Play.';

/**
 * No alternateName: it said "Devora", a different word from the brand. The
 * schema and og:site_name say "DevoraX" and nothing else. If a variant is ever
 * wanted, use the domain form, "thedevorax", never another word.
 */
export const BRAND_FACTS = {
  name: 'DevoraX',
  founded: '2022',
  basedIn: 'Pakistan, working remotely with clients worldwide',
  team: 'Two people: Sameem Amjad, Founder & Lead Architect Engineer, and Usman, Co-founder',
  whatWeDo:
    'Finish and ship stuck apps: payments that work, and real iOS and Android apps, prepared and submitted to the App Store and Google Play',
  whoItIsFor:
    'Founders whose app was built with Lovable, Base44, Replit, Bolt or Cursor, runs on Sharetribe, or was left half-built by a previous developer',
  // The profile is in Sameem's name but sells DevoraX's services, and the team
  // delivered the orders, so the record is the studio's (owner decision,
  // 8 Nov 2026). It still says whose name the profile is in, because that is
  // the name a reader finds on Fiverr.
  trackRecord: "DevoraX's Fiverr profile, in Sameem Amjad's name: 5.0 rating across 50+ projects since January 2022",
  clientCountries: 'United States, United Kingdom, Canada and Hong Kong',
  certifications: 'None. DevoraX holds no security or compliance certifications.',
  // The hours the booking system offers (WORK_WINDOWS in
  // lib/booking/availability.ts). Change both together. A full sentence, so
  // it can be printed on its own; the US times cover both halves of the year,
  // because profiles copy this line and it has to stay true after March.
  callHours:
    'Monday to Friday, 10 am to 6 pm and 7 pm to 11 pm PKT (UTC+5). The evening slots are 9 am to 1 pm US Eastern, or 10 am to 2 pm while the US is on daylight saving time.',
  salesEmail: 'business@thedevorax.tech',
  supportEmail: 'support@thedevorax.tech',
};

/** Revision date of BRAND_FACTS and the entity statement. Feeds the /about and
 *  /press sitemap entries. 7 Nov 2026: the evening call slots were added to
 *  callHours; the entity statement and whatWeDo lost their approval promise;
 *  the "Devora" alternateName went. 8 Nov 2026: trackRecord names the Fiverr
 *  profile as DevoraX's, in Sameem's name (owner decision). 16 Nov 2026:
 *  whoItIsFor names Base44, which the door pages already serve. */
export const BRAND_FACTS_UPDATED = '2026-11-16T00:00:00.000Z';

/**
 * WhatsApp: the same business number sameemamjad.com uses (Sameem's request,
 * 19 Dec 2026). `display` is how a person writes it; the wa.me link needs the
 * bare international digits. wa.me opens the WhatsApp app on a phone and
 * WhatsApp Web on a desktop. The link is written out literally so
 * scripts/check-links.mjs, which reads source text, can test it.
 */
export const WHATSAPP = {
  display: '+92 371 1285190',
  url: 'https://wa.me/923711285190',
};

/**
 * A wa.me link with the first message already typed. The page it came from is
 * in the text, so a WhatsApp lead says where it started: analytics sees the
 * click, but only the message itself reaches the phone.
 */
export function whatsappHref(pathname = '/'): string {
  const page = pathname && pathname !== '/' ? `thedevorax.tech${pathname}` : 'thedevorax.tech';
  const text = `Hi DevoraX, I found you on ${page} and I'd like to talk about a project.`;
  return `${WHATSAPP.url}?text=${encodeURIComponent(text)}`;
}

export type Profile = { label: string; url: string };

/**
 * Profiles the studio controls. The Organization's sameAs lists exactly these,
 * and the footer links to each, so the links run in both directions.
 */
export const ORG_PROFILES: Profile[] = [
  // { label: 'LinkedIn', url: 'https://www.linkedin.com/company/devorax' },
  // { label: 'GitHub', url: 'https://github.com/devorax' },
];

/** Sameem's own profiles: the founder's Person sameAs on /team. */
export const FOUNDER_PROFILES: Profile[] = [
  { label: 'Personal site', url: 'https://sameemamjad.com' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/sameem-amjad-dev/' },
  { label: 'Fiverr', url: 'https://www.fiverr.com/sameemamjad' },
  // Added 30 Nov 2026 at Sameem's request. Share-tracking parameters removed;
  // PeoplePerHour is the address its pph.me/sameem-amjad short link redirects
  // to (the page's own canonical URL).
  { label: 'Upwork', url: 'https://www.upwork.com/freelancers/~01138a1c09cad4ab6e' },
  {
    label: 'PeoplePerHour',
    url: 'https://www.peopleperhour.com/freelancer/sameem-amjad-senior-backend-full-stack-engineer-zzyjxjay',
  },
  { label: 'Freelancer.com', url: 'https://www.freelancer.com/u/sameemamjadarsu7' },
];
