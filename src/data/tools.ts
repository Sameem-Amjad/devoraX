/**
 * Free tools at /tools/{slug}.
 *
 * A tool earns a place here only if it does real work in the browser with
 * nothing sent anywhere: a deterministic check whose rules are printed on the
 * page, so a visitor can see why it said what it said. No tool asks for an
 * email, stores what is typed or pasted into it, or calls an API. Each one
 * names its limits and points to the DevoraX page that sells the matching work.
 *
 * Text fields use the content files' format (lib/richText.ts): paragraphs
 * separated by a blank line, links written [anchor](/path).
 *
 * Plain data with no imports, so the content audit can read the literal
 * (scripts/lib/read-data.mjs).
 */
export type ToolSection = {
  /** Anchor, lowercase-hyphenated. */
  id: string;
  heading: string;
  body: string;
  bullets?: string[];
};

export type Tool = {
  slug: string;
  /** Anchor text for every link to the tool, and the card title on /tools. */
  name: string;
  /** The visible H1. */
  h1: string;
  /** At most 50 characters; the template appends " | DevoraX". */
  title: string;
  /** 120 to 155 characters. */
  meta_description: string;
  /** Answer-first: what the tool does, for whom, and that nothing leaves the browser. */
  summary: string;
  /** One or two sentences for the /tools card. */
  card: string;
  /** Explanatory sections under the tool: how it works, the rules, what to do next. */
  sections: ToolSection[];
  /** What the tool cannot tell you. */
  limitations: string[];
  get_help: { heading: string; body: string; href: string; label: string };
  /** Paths on this site worth reading next. */
  related: string[];
  /** ISO dates. */
  published: string;
  updated: string;
};

export const TOOLS: Tool[] = [
{
  "slug": "supabase-rls-checker",
  "name": "Supabase RLS checker",
  "h1": "Supabase RLS checker: see what your public key can reach",
  "title": "Supabase RLS Checker: Find Exposed Tables",
  "meta_description": "Free Supabase RLS checker: run one read-only query, paste the result, and see which tables, views, functions and buckets anyone can read or change.",
  "summary": "This checker reads your Supabase project's security settings and tells you, table by table, who can read or change your data through the public API: anyone with your app's public key, any signed-in user, or only the right people. You run one read-only query in the Supabase SQL editor and paste the result here. The check runs in your browser, and what you paste is not sent to DevoraX or stored.",
  "card": "Run one read-only query in Supabase, paste the result, and see which tables, views, functions and storage buckets your public key exposes, with a fix for each finding.",
  "sections": [
    {
      "id": "why-it-matters",
      "heading": "Why apps built with Lovable, Bolt or Replit need this check",
      "body": "A Supabase app's project address and public key (the anon or publishable key) ship in the JavaScript every visitor downloads. That is by design: the key only identifies the project, and Row Level Security (RLS) decides what each request may see. When RLS is off, or a policy lets everyone through, anyone can copy the key from the browser and query your tables directly, without opening your app at all.\n\nAI builders create tables and policies quickly, and a prompt that fixes one screen can loosen a policy that protected another. Lovable's own documentation says missing RLS policies are the most common way app data gets exposed, and [CVE-2025-48757](https://nvd.nist.gov/vuln/detail/CVE-2025-48757), a vulnerability record that Lovable disputes, describes unauthenticated reads and writes to the databases of Lovable-generated sites through insufficient RLS policies. The usual results are a table with RLS turned off, a policy whose condition is simply true, or a policy that only checks that someone is signed in, which on an app with open sign-up means everyone. This tool looks for exactly those patterns, plus the ways around RLS that are easy to miss: views, SECURITY DEFINER functions and public storage buckets."
    },
    {
      "id": "how-it-works",
      "heading": "How the check works",
      "body": "The query reads the database's own catalog: which tables have RLS turned on, every policy with its roles, command and condition, which privileges the anon and authenticated roles hold, which functions run with their owner's rights, and which storage buckets are public. It returns that as one JSON value. It does not read a single row of your data and it changes nothing, which you can confirm by reading it: it only selects from Postgres system catalogs and storage.buckets.\n\nThe rules are applied in this page's JavaScript, the same way every time, and each one is listed under the tool with the matching check in Supabase's own linter, where there is one.\n\nSupabase's Security Advisor, in your project dashboard, runs similar checks and you should read it too. This tool adds three things: it explains each finding in plain words for whoever owns the app, it flags policies that only check that someone is signed in (which a check for conditions set to true misses, and which still let every user read every row), and it gives SQL to start each fix from. The fixes use placeholders such as <owner_column> where only you know the right column.",
      "bullets": [
        "Critical: data that people who should not see it can read or change today.",
        "High: a gap someone can use once they know where to look.",
        "Review: right in some apps, a leak in others, such as a public catalogue table.",
        "Info: not a hole, but worth knowing, such as a table that returns no rows because it has no policy."
      ]
    },
    {
      "id": "after-the-check",
      "heading": "What to do with the results",
      "body": "Fix the critical findings first, and test each fix the way an outsider would: the [signed-out request test](/insights/vibe-coded-app-security-checklist#item-signed-out-read) and the [second-user test](/insights/vibe-coded-app-security-checklist#item-cross-user) in our checklist show how to call your API with only the public key, and as one user asking for another user's rows. Turning RLS on without adding policies blocks your own app too, so add the policies your screens need in the same change.\n\nIf your project runs on Lovable's built-in backend rather than your own Supabase account, its SQL editor is under More, then Database, then Manage. The query uses only standard Postgres catalogs and Supabase's storage table. We tested it on a Postgres database set up with Supabase's roles, grants and storage tables; we have not run it on Lovable's backend. Two guides on Sameem Amjad's site go deeper on the errors you may meet next: [what \"RLS disabled in public\" means and how to fix it](https://sameemamjad.com/guides/supabase-rls-disabled-in-public), and [why a table says \"permission denied\" (42501) and the grants that fix it](https://sameemamjad.com/guides/supabase-permission-denied-for-table-42501)."
    }
  ],
  "limitations": [
    "It reads settings, not meaning. A policy such as (auth.uid() = user_id) passes here even if user_id is the wrong column; only testing with real accounts shows that.",
    "It covers the schemas you list in the query (public by default), policies on storage.objects and the public flag on buckets. It does not check edge functions, server code, API keys in your frontend, or your auth settings.",
    "A result with no findings is not a security certification. It means none of the patterns on this page were found."
  ],
  "get_help": {
    "heading": "Found more than you want to fix alone?",
    "body": "Our $400 vibe code audit starts where this tool stops: we test your app with real accounts for each type of user, signed out and as a second user, read the code behind the policies, and give each part a keep, harden or rebuild verdict. The $400 is credited to the paid step that follows if you go ahead.",
    "href": "/solutions/fix-vibe-coded-app",
    "label": "Vibe Code Audit"
  },
  "related": [
    "/insights/vibe-coded-app-security-checklist",
    "/insights/supabase-rls-multi-vendor-marketplace",
    "/solutions/lovable-cloud-to-supabase-migration",
    "/solutions/fix-vibe-coded-app"
  ],
  "published": "2026-11-30T00:00:00.000Z",
  "updated": "2026-11-30T00:00:00.000Z"
},
{
  "slug": "app-store-readiness-check",
  "name": "App Store readiness self-check",
  "h1": "App Store and Google Play readiness self-check for web apps",
  "title": "App Store Readiness Check for Web Apps",
  "meta_description": "Free App Store and Google Play readiness self-check for apps built from a website: answer up to 12 checks and see what to fix before you submit.",
  "summary": "This self-check turns Apple's and Google's review rules into yes-or-no questions for your app, and builds the list of what to fix before you submit, sorted by what would stop the submission, what commonly gets apps rejected, and what sets your launch date. It is written for apps that started as a website, such as a Lovable, Base44 or Replit app in an app shell, and works for native apps too. Your answers stay in your browser.",
  "card": "Answer up to 12 checks about your app and get the list of what to fix before you submit to the App Store or Google Play, each linked to a test you can run.",
  "sections": [
    {
      "id": "what-it-checks",
      "heading": "What the self-check covers",
      "body": "Each question restates one item from the Store review group of our [security and launch checklist](/insights/vibe-coded-app-security-checklist#group-store-review), which quotes Apple's App Review Guidelines (as updated on 16 October 2026) and Google's Play Console Help (as read in November 2026). Your first answers decide which questions apply: an Android-only app skips Apple's rules, an app without accounts skips the demo account and account deletion, and an app that sells nothing digital skips in-app purchase.",
      "bullets": [
        "Stops the submission: a wrapped website with nothing a browser can't do (guideline 4.2), submitting a wrapped app under someone else's developer account (4.2.6), digital features sold without Apple's in-app purchase (3.1.1) or, on Android, outside Google Play's billing system, Google Play's closed test on new personal accounts, and Google Play's target API level.",
        "Common rejection reasons: no working demo account for the reviewer (2.1), purchases that cannot be restored, no account deletion inside the app (5.1.1(v)), a social login without Sign in with Apple or an equivalent (4.8), and privacy answers that don't match the app.",
        "Sets your launch date: a D-U-N-S Number for a company account, and the 14 days of Google Play's closed test."
      ]
    },
    {
      "id": "wrapped-apps",
      "heading": "Why apps built from a website get extra questions",
      "body": "An app that loads your website in a native shell (Capacitor, Median or a builder's wrapper) meets the same review as any other app, and Apple's guideline 4.2 asks for features, content and interface that go beyond a repackaged website. That is why the first question for a wrapped iOS app is whether it does something a browser cannot, such as push notifications, offline use, camera access or Sign in with Apple, and whether a reviewer meets it straight away. Sameem Amjad's guide to [guideline 4.2 rejections](https://sameemamjad.com/guides/app-store-guideline-4-2-minimum-functionality) covers what to change after one, and his guide to [Google Play's 12 testers for 14 days](https://sameemamjad.com/guides/google-play-closed-testing-12-testers-14-days) covers the closed test."
    },
    {
      "id": "after-the-check",
      "heading": "What to do with your list",
      "body": "Start with the items that stop the submission, because no amount of polish gets past them, and start the Google Play closed test and the D-U-N-S request early, because they run on the calendar rather than on your effort. Each item on your list links to the matching check in our checklist, with a test you can run yourself. Answers marked Not sure are listed separately: those are the ones to test before you submit, not after a rejection."
    }
  ],
  "limitations": [
    "It grades your answers, not your app. A yes means you told it the app clears that item; only testing the build shows whether it does.",
    "It covers the review rules that most often affect apps built from a website. App Review and Google Play review cover more, including content, safety and legal rules for your category.",
    "Apple and Google decide approval. No list, this one included, can promise it."
  ],
  "get_help": {
    "heading": "Want the list handled for you?",
    "body": "Our iOS and Android launch covers the native features, the store listing, Apple's App Privacy details and Google's Data safety form; we submit the app and answer the reviewers. It starts from $2,400, with the $400 audit credited to it if you start with one. In-app purchase or a US web-checkout link is a separate line in the launch quote.",
    "href": "/solutions/lovable-app-to-app-store",
    "label": "Lovable App to the App Store"
  },
  "related": [
    "/solutions/lovable-app-to-app-store",
    "/insights/vibe-coded-app-security-checklist",
    "/tools/supabase-rls-checker"
  ],
  "published": "2026-11-30T00:00:00.000Z",
  "updated": "2026-11-30T00:00:00.000Z"
},
];

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

/** The newest tool's date, for the /tools hub's sitemap entry. */
export function toolsUpdated(): string | undefined {
  return TOOLS.map((t) => t.updated).sort().at(-1);
}
