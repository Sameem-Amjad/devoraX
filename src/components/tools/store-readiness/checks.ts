/**
 * The App Store and Google Play readiness self-check: its questions, which ones
 * apply to which app, and how answers are graded. Pure data and functions, so
 * the result for a set of answers is always the same and can be tested.
 *
 * Every check restates one item of the Store review group in the checklist at
 * /insights/vibe-coded-app-security-checklist, which quotes Apple's and
 * Google's own pages with dates (Apple's App Review Guidelines as updated
 * 16 October 2026; Play Console Help as read in November 2026). `item` is that
 * checklist item's id, and the result links to it for the full test. When the
 * checklist item changes, change the check here with it.
 *
 * Nothing here predicts approval: the stores decide. A check answered "yes"
 * means the app clears that item as the visitor described it, nothing more.
 */

export type Stores = 'ios' | 'android' | 'both';
export type Build = 'wrapped' | 'native';
export type PlayAccount = 'personal-new' | 'personal-old' | 'organisation' | 'none';

export type Context = {
  stores: Stores;
  build: Build;
  accounts: boolean;
  digital: boolean;
  social: boolean;
  company: boolean;
  playAccount: PlayAccount;
};

export type Answer = 'yes' | 'no' | 'unsure';

/**
 * blocker: the store will refuse or the console won't let you publish until it
 * is done. risk: a common reason for a rejection. timing: not a rejection, but
 * it sets the earliest launch date.
 */
export type Weight = 'blocker' | 'risk' | 'timing';

export type Check = {
  id: string;
  /** The checklist item it restates (#item-{item}). */
  item: string;
  /** Where "how to test it" links when no checklist item covers the check. */
  href?: string;
  store: 'Apple' | 'Google Play' | 'Both';
  /** Asked as a yes/no question, "yes" being the ready answer. */
  question: string;
  /** One line under the question: what counts as yes. */
  hint: string;
  weight: Weight;
  /** What a "no" means and what to do, in a sentence or two. */
  ifNo: string;
  applies: (c: Context) => boolean;
};

const ios = (c: Context) => c.stores !== 'android';
const android = (c: Context) => c.stores !== 'ios';

export const CHECKS: Check[] = [
  {
    id: 'native-value',
    item: 'guideline-4-2',
    store: 'Apple',
    question: 'Does the iOS app do something your website cannot, and can a reviewer find it within the first minute?',
    hint: 'For example push notifications, offline use, camera or file access, Sign in with Apple or a widget. A wrapper that only shows the site does not count.',
    weight: 'blocker',
    ifNo: 'Guideline 4.2 asks for "features, content, and UI that elevate it beyond a repackaged website". Plan at least one native feature the reviewer meets straight away before you submit.',
    applies: (c) => ios(c) && c.build === 'wrapped',
  },
  {
    id: 'own-account',
    item: 'own-developer-account',
    store: 'Apple',
    question: 'Will the app be submitted under your own or your company\'s Apple developer account?',
    hint: 'Not under the account of a template provider, an app-building service or a freelancer.',
    weight: 'blocker',
    ifNo: 'Guideline 4.2.6 rejects apps made with a template or app generation service unless the provider of the app\'s content submits them. Enrol your own account first, so the app is in your name from its first submission.',
    applies: (c) => ios(c) && c.build === 'wrapped',
  },
  {
    id: 'duns',
    item: 'own-developer-account',
    store: 'Both',
    question: 'Do you already have a D-U-N-S Number for the company you will publish under?',
    hint: 'Apple and Google both ask for one when the developer account is an organisation.',
    weight: 'timing',
    ifNo: 'Request it today. As of November 2026 Apple says to allow up to 5 business days to get it from Dun & Bradstreet, then up to 2 business days for Apple to receive it.',
    applies: (c) => c.company,
  },
  {
    id: 'iap-rule',
    item: 'iap-or-us-link',
    store: 'Apple',
    question: 'On iOS, do digital features and subscriptions use Apple\'s in-app purchase (with, on the US storefront only, an optional link to your web checkout)?',
    hint: 'Physical goods and services used outside the app are the exception: they must not use in-app purchase.',
    weight: 'blocker',
    ifNo: 'Guideline 3.1.1 says that to unlock features or functionality "you must use in-app purchase". The US storefront allows a link to your web checkout as well (3.1.1(a)), and App Review decides whether a US app can rely on the link alone.',
    applies: (c) => ios(c) && c.digital,
  },
  {
    id: 'play-billing',
    item: 'iap-or-us-link',
    href: '/solutions/lovable-app-to-app-store#in-app-purchase',
    store: 'Google Play',
    question: 'On Android, do digital features and subscriptions use Google Play\'s billing system, or a Google program you have enrolled in for that region?',
    hint: 'Physical goods and services must not use Google Play\'s billing system.',
    weight: 'blocker',
    ifNo: 'As of November 2026, Google Play\'s Payments policy requires its billing system for digital content and features sold in the app. Another billing system, or a link out to pay, is allowed only in eligible regions after enrolling in Google\'s program for that region, such as its US external content links program.',
    applies: (c) => android(c) && c.digital,
  },
  {
    id: 'iap-works',
    item: 'iap-works',
    store: 'Both',
    question: 'Can a tester buy each product with a test account (Apple\'s sandbox or Google Play\'s licence testers), reinstall the app and get the purchase back?',
    hint: 'And does your server record each purchase against the right user?',
    weight: 'risk',
    ifNo: 'Guideline 2.1(b) asks for purchases that are complete, visible to the reviewer and working, and 3.1.1 asks for a way to restore them. Test the whole loop on the review build.',
    applies: (c) => c.digital,
  },
  {
    id: 'demo-account',
    item: 'review-access',
    store: 'Both',
    question: 'Will the reviewer get a demo account that reaches every paid or gated screen, and that will not expire or ask for an emailed code?',
    hint: 'With the backend running for the whole review.',
    weight: 'risk',
    ifNo: 'Guideline 2.1(a) asks for demo account details whenever an app has a login. Create a review account and test it on a fresh install over mobile data.',
    applies: (c) => c.accounts,
  },
  {
    id: 'deletion',
    item: 'account-deletion',
    store: 'Both',
    question: 'Can people delete their account and its data from inside the app?',
    hint: 'Deactivation alone does not count. Google Play also asks for a web page that accepts deletion requests.',
    weight: 'risk',
    ifNo: 'Apple\'s guideline 5.1.1(v): "If your app supports account creation, you must also offer account deletion within the app." Add it, and check the user\'s rows actually go.',
    applies: (c) => c.accounts,
  },
  {
    id: 'login-services',
    item: 'login-services',
    store: 'Apple',
    question: 'Is Sign in with Apple (or another login that meets guideline 4.8) offered next to the social sign-in buttons?',
    hint: 'Apps that only use their own email and password sign-in are exempt.',
    weight: 'risk',
    ifNo: 'Guideline 4.8 asks apps whose main account uses a third-party login to also offer one that limits data to name and email and lets users hide their email. Sign in with Apple meets it.',
    applies: (c) => ios(c) && c.social,
  },
  {
    id: 'privacy',
    item: 'privacy-answers',
    store: 'Both',
    question: 'Do your privacy policy, Apple\'s App Privacy answers and Google\'s Data safety form all list every service the app sends data to?',
    hint: 'Your backend, Stripe, analytics, error tracking, push and any AI provider, and what each receives.',
    weight: 'risk',
    ifNo: 'Both stores reject apps whose declarations do not match what the app collects. List the services first, then fill in the forms from that list.',
    applies: () => true,
  },
  {
    id: 'closed-test',
    item: 'play-closed-test',
    store: 'Google Play',
    question: 'Have at least 12 testers been opted in to a closed test of the app for 14 days in a row?',
    hint: 'Required before production access on personal Google Play accounts created after 13 November 2023.',
    weight: 'blocker',
    ifNo: 'Play Console keeps production disabled until the closed test is done, then reviews your application for production access, which it says "usually takes seven days or less". Start the test now; it sets your earliest Android launch date.',
    applies: (c) => android(c) && (c.playAccount === 'personal-new' || c.playAccount === 'none'),
  },
  {
    id: 'target-api',
    item: 'android-target-api',
    store: 'Google Play',
    question: 'Does the Android build target API level 36 (Android 16) or higher?',
    hint: 'targetSdkVersion in the Android project; in a Capacitor wrapper it is in android/variables.gradle.',
    weight: 'blocker',
    ifNo: 'Since 31 August 2026 Google Play has required new apps and updates to target API level 36 or higher. Capacitor\'s docs pair target SDK 36 with Capacitor 8, so an older Capacitor version means upgrading first.',
    applies: android,
  },
];

export const WEIGHT_LABEL: Record<Weight, string> = {
  blocker: 'Stops the submission',
  risk: 'Common rejection reason',
  timing: 'Sets your launch date',
};

export type Graded = {
  check: Check;
  answer: Answer | undefined;
  /** ready: answered yes. todo: answered no. unknown: not sure or unanswered. */
  status: 'ready' | 'todo' | 'unknown';
};

export type Result = {
  graded: Graded[];
  ready: number;
  total: number;
  todo: Record<Weight, number>;
  unknown: number;
};

export function applicable(ctx: Context): Check[] {
  return CHECKS.filter((c) => c.applies(ctx));
}

export function grade(ctx: Context, answers: Record<string, Answer | undefined>): Result {
  const graded: Graded[] = applicable(ctx).map((check) => {
    const answer = answers[check.id];
    return { check, answer, status: answer === 'yes' ? 'ready' : answer === 'no' ? 'todo' : 'unknown' };
  });
  const todo: Record<Weight, number> = { blocker: 0, risk: 0, timing: 0 };
  for (const g of graded) if (g.status === 'todo') todo[g.check.weight]++;
  return {
    graded,
    ready: graded.filter((g) => g.status === 'ready').length,
    total: graded.length,
    todo,
    unknown: graded.filter((g) => g.status === 'unknown').length,
  };
}
