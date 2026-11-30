/**
 * The Supabase RLS checker's rules, as a pure function of the JSON the
 * checker's SQL query returns (see query.ts). No network, no storage, no
 * randomness: the same report always gives the same findings, and every rule
 * here is described in words on the tool's page (RULES below).
 *
 * Postgres facts the rules rely on (PostgreSQL docs, "Row Security Policies"
 * and CREATE POLICY):
 *  - A role needs the table privilege first; RLS then filters rows. A table with
 *    RLS disabled gives every row to any role holding the privilege.
 *  - Permissive policies are OR'ed together; restrictive ones only narrow. With
 *    RLS enabled and no permissive policy for a command, that command sees no
 *    rows (reads come back empty, writes fail).
 *  - A policy for PUBLIC applies to every role, so to `anon` and `authenticated`.
 *  - USING filters existing rows (SELECT, UPDATE, DELETE); WITH CHECK tests new
 *    rows (INSERT, UPDATE). An UPDATE or ALL policy without WITH CHECK uses its
 *    USING expression for both.
 *  - Views run with their owner's privileges unless created with
 *    security_invoker (Postgres 15+), so they can bypass the RLS of the tables
 *    they read. Materialized views cannot have RLS at all.
 *  - A SECURITY DEFINER function runs with its owner's rights.
 */

export type Severity = 'critical' | 'high' | 'review' | 'info';

export type Grants = { select: boolean; insert: boolean; update: boolean; delete: boolean };

export type Relation = {
  schema: string;
  name: string;
  kind: 'table' | 'view' | 'materialized_view' | 'foreign_table';
  rls_enabled: boolean;
  rls_forced: boolean;
  security_invoker: boolean;
  anon: Grants;
  authenticated: Grants;
};

export type Policy = {
  schema: string;
  table: string;
  name: string;
  permissive: string;
  roles: string[];
  command: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'ALL';
  using: string | null;
  check: string | null;
};

export type Fn = {
  schema: string;
  name: string;
  args: string;
  security_definer: boolean;
  search_path_set: boolean;
  anon_execute: boolean;
  authenticated_execute: boolean;
};

export type Bucket = { id: string; public: boolean };

export type Report = {
  tool: 'devorax-supabase-rls-check';
  version: number;
  relations: Relation[];
  policies: Policy[];
  functions: Fn[];
  buckets: Bucket[];
};

export type Finding = {
  rule: string;
  severity: Severity;
  /** What it is about: "public.orders", "bucket invoices". */
  target: string;
  title: string;
  detail: string;
  /** SQL to fix or start fixing it. Placeholders are written <like_this>. */
  fix?: string;
};

export type Analysis = {
  findings: Finding[];
  counts: Record<Severity, number>;
  /** Tables, views, policies, functions and buckets the report contained. */
  scanned: { tables: number; views: number; policies: number; functions: number; buckets: number };
};

export const SEVERITY_ORDER: Severity[] = ['critical', 'high', 'review', 'info'];

/** Each rule in plain words, printed on the tool page so its reasoning can be checked. */
/**
 * `lint` names the matching check in Supabase's own database linter (shown in
 * the dashboard's Security Advisor), where there is one, as listed in
 * Supabase's linter docs on 30 Nov 2026.
 */
export const RULES: { id: string; severity: Severity; text: string; lint?: string }[] = [
  { id: 'rls-off-anon', severity: 'critical', text: 'A table has Row Level Security turned off and the anon role holds a privilege on it, so anyone with your public (anon or publishable) key can read or change every row through the Data API.', lint: '0013_rls_disabled_in_public' },
  { id: 'rls-off-authenticated', severity: 'high', text: 'A table has Row Level Security turned off and only signed-in users hold privileges on it, so every signed-in user can read or change every row.', lint: '0013_rls_disabled_in_public' },
  { id: 'anon-write-any', severity: 'critical', text: 'A policy lets anonymous visitors update or delete any row (its condition is simply true).', lint: '0024_permissive_rls_policy' },
  { id: 'authenticated-write-any', severity: 'critical', text: 'A policy lets any signed-in user update or delete any row: its condition is true, or only checks that someone is signed in.', lint: '0024_permissive_rls_policy' },
  { id: 'authenticated-read-all', severity: 'high', text: 'A policy lets any signed-in user read every row: its condition is true, or only checks that someone is signed in (auth.role() = \'authenticated\', auth.uid() IS NOT NULL). If anyone can sign up, that is everyone. Rated above a public table, because a sign-in check usually means the rows were meant to be private.', lint: '0024_permissive_rls_policy' },
  { id: 'uid-is-null', severity: 'critical', text: 'A policy accepts auth.uid() IS NULL (usually as "... or auth.uid() is null"), which is true for every request made with only the public key, so signed-out visitors get through.' },
  { id: 'user-metadata', severity: 'high', text: 'A policy trusts user_metadata, which signed-in users can change themselves, so they can grant themselves the access the policy controls.', lint: '0015_rls_references_user_metadata' },
  { id: 'definer-view', severity: 'high', text: 'A view without security_invoker is readable through the API. It runs with its owner\'s rights, so it can return rows that the RLS on its tables would hide.', lint: '0010_security_definer_view' },
  { id: 'definer-function-anon', severity: 'high', text: 'A SECURITY DEFINER function in an exposed schema can be called by anonymous visitors (POST /rest/v1/rpc/<name>), and it runs with its owner\'s rights, past RLS.', lint: '0028_anon_security_definer_function_executable' },
  { id: 'storage-anon-write', severity: 'high', text: 'A policy on storage.objects lets anonymous visitors upload, replace or delete files with no condition at all, in every bucket.' },
  { id: 'anon-read-all', severity: 'review', text: 'A policy lets anyone read every row. Right for a public catalogue or blog; a leak for anything personal.', lint: '0024_permissive_rls_policy' },
  { id: 'anon-insert-any', severity: 'review', text: 'A policy lets anonymous visitors insert any row (a public form, say). Check the table cannot be filled with junk or with values your app trusts.', lint: '0024_permissive_rls_policy' },
  { id: 'authenticated-insert-any', severity: 'review', text: 'A policy lets any signed-in user insert any row, including rows that name another user as their owner.', lint: '0024_permissive_rls_policy' },
  { id: 'materialized-view', severity: 'review', text: 'A materialized view is readable through the API. RLS cannot apply to materialized views, so whoever holds the grant reads all of it.' },
  { id: 'definer-function-authenticated', severity: 'review', text: 'A SECURITY DEFINER function can be called by any signed-in user and runs with its owner\'s rights.', lint: '0029_authenticated_security_definer_function_executable' },
  { id: 'definer-search-path', severity: 'review', text: 'A SECURITY DEFINER function has no fixed search_path, so objects it calls could be swapped for others by name.', lint: '0011_function_search_path_mutable' },
  { id: 'public-bucket', severity: 'review', text: 'A storage bucket is public: anyone with a file\'s URL can download it, and no policy is checked for those downloads.' },
  { id: 'storage-authenticated-write', severity: 'review', text: 'A policy on storage.objects lets any signed-in user upload, replace or delete any file.' },
  { id: 'rls-on-no-policy', severity: 'info', text: 'A table has RLS turned on but no policy for the API roles, so requests return no rows and writes fail. Safe, and the usual reason a list in the app comes back empty.', lint: '0008_rls_enabled_no_policy' },
  { id: 'rls-on-no-grants', severity: 'info', text: 'A table has RLS turned on but the API roles hold no privileges on it, so requests fail with "permission denied" (error 42501) before any policy is checked. Since 30 October 2026, new Supabase tables start without these grants.' },
  { id: 'rls-off-no-grants', severity: 'info', text: 'A table has RLS turned off but the API roles hold no privileges on it, so the Data API cannot reach it. Turn RLS on anyway, in case a grant is added later.', lint: '0013_rls_disabled_in_public' },
  { id: 'per-row-auth-call', severity: 'info', text: 'A policy calls auth.uid() or auth.jwt() directly. Wrapping it as (select auth.uid()) lets Postgres evaluate it once per query instead of once per row.', lint: '0003_auth_rls_initplan' },
];

const RULE_TEXT = Object.fromEntries(RULES.map((r) => [r.id, r]));

const q = (schema: string, name: string) => `${schema}.${name}`;
const anyGrant = (g: Grants) => g.select || g.insert || g.update || g.delete;
const grantList = (g: Grants) =>
  (['select', 'insert', 'update', 'delete'] as const).filter((k) => g[k]).map((k) => k.toUpperCase()).join(', ');

/** Postgres prints a bare `true` for USING (true). */
const isTrue = (expr: string | null) => expr !== null && /^\(?\s*true\s*\)?$/i.test(expr.trim());

/**
 * Conditions that only ask "is someone signed in?", as Postgres prints them:
 * (auth.role() = 'authenticated'::text), (auth.uid() IS NOT NULL), and the
 * same with the call wrapped in a SELECT.
 */
const AUTH_CALL = String.raw`(?:auth\.(?:uid|role)\(\)|\(\s*SELECT\s+auth\.(?:uid|role)\(\)(?:\s+AS\s+\w+)?\s*\))`;
const SIGNED_IN_ONLY = new RegExp(
  String.raw`^\(*\s*(?:${AUTH_CALL}\s+IS\s+NOT\s+NULL|${AUTH_CALL}\s*=\s*'authenticated'(?:::text)?)\s*\)*$`,
  'i'
);
const isSignedInOnly = (expr: string | null) => expr !== null && SIGNED_IN_ONLY.test(expr.trim());
const isOpenForSignedIn = (expr: string | null) => isTrue(expr) || isSignedInOnly(expr);

type Cmd = 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';

/** auth.uid() IS NULL, as Postgres prints it, with or without a (SELECT ...) wrapper. */
const UID_IS_NULL = /auth\.uid\(\)(?:\s+AS\s+\w+)?\s*\)?\s*IS\s+NULL/i;

const appliesTo = (p: Policy, role: 'anon' | 'authenticated') =>
  p.roles.includes(role) || p.roles.includes('public');

const covers = (p: Policy, cmd: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE') => p.command === cmd || p.command === 'ALL';

/** The expression that decides which rows a command can touch. */
function rowCondition(p: Policy, cmd: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE'): string | null {
  if (cmd === 'INSERT') return p.check ?? (p.command === 'ALL' ? p.using : null);
  return p.using;
}

/** True when the expression calls auth.uid()/auth.jwt()/auth.role() outside a (SELECT …) wrapper. */
function hasPerRowAuthCall(expr: string | null): boolean {
  if (!expr) return false;
  const unwrapped = expr.replace(/\(\s*SELECT\s+auth\.(?:uid|jwt|role)\(\)(?:\s+AS\s+\w+)?\s*\)/gi, '');
  return /auth\.(?:uid|jwt|role)\(\)/i.test(unwrapped);
}

function finding(rule: string, target: string, title: string, detail: string, fix?: string): Finding {
  return { rule, severity: RULE_TEXT[rule].severity, target, title, detail, fix };
}

const OWNER_POLICY = (table: string) =>
  `-- Replace <owner_column> with the column that holds the owner's user id.\ncreate policy "Owners can read their rows" on ${table}\n  for select to authenticated\n  using ((select auth.uid()) = <owner_column>);`;

export function analyze(report: Report): Analysis {
  const out: Finding[] = [];
  const tables = report.relations.filter((r) => r.kind === 'table' || r.kind === 'foreign_table');
  const views = report.relations.filter((r) => r.kind === 'view');
  const matviews = report.relations.filter((r) => r.kind === 'materialized_view');
  const permissive = report.policies.filter((p) => p.permissive.toUpperCase() === 'PERMISSIVE');
  const tablePolicies = (t: Relation) => permissive.filter((p) => p.schema === t.schema && p.table === t.name);
  const restrictive = report.policies.filter((p) => p.permissive.toUpperCase() === 'RESTRICTIVE');
  const GRANT_KEY = { SELECT: 'select', INSERT: 'insert', UPDATE: 'update', DELETE: 'delete' } as const;
  /** Whether a role can use this policy for a command: it applies, the role has the privilege, and no restrictive policy narrows it. */
  const canUse = (p: Policy, role: 'anon' | 'authenticated', cmd: Cmd) => {
    if (!appliesTo(p, role)) return false;
    const rel = report.relations.find((r) => r.schema === p.schema && r.name === p.table);
    if (rel && !rel[role][GRANT_KEY[cmd]]) return false;
    return !restrictive.some((r) => r.schema === p.schema && r.table === p.table && appliesTo(r, role) && covers(r, cmd));
  };

  for (const t of tables) {
    const name = q(t.schema, t.name);
    if (!t.rls_enabled) {
      if (anyGrant(t.anon)) {
        out.push(finding('rls-off-anon', name, `RLS is off on ${name}, and anonymous visitors can use it`,
          `Row Level Security is disabled, and the anon role holds ${grantList(t.anon)} on this table. Your public key ships in your app's JavaScript, so anyone can call the Data API with it and ${t.anon.select ? 'read every row' : 'write to this table'}${t.anon.select && (t.anon.update || t.anon.delete) ? ', and change or delete rows' : ''}.`,
          `alter table ${name} enable row level security;\n-- Turning RLS on blocks all API access until you add policies, so add the ones your app needs:\n${OWNER_POLICY(name)}`));
      } else if (anyGrant(t.authenticated)) {
        out.push(finding('rls-off-authenticated', name, `RLS is off on ${name}, and every signed-in user can use it`,
          `Row Level Security is disabled, and the authenticated role holds ${grantList(t.authenticated)}. Any signed-in user can read or change every row through the Data API.`,
          `alter table ${name} enable row level security;\n${OWNER_POLICY(name)}`));
      } else {
        out.push(finding('rls-off-no-grants', name, `RLS is off on ${name}, but the API roles cannot reach it`,
          'The anon and authenticated roles hold no privileges on this table, so the Data API cannot read or write it today. One future GRANT would expose every row.',
          `alter table ${name} enable row level security;`));
      }
      continue;
    }

    const pols = tablePolicies(t);
    const apiPols = pols.filter((p) => appliesTo(p, 'anon') || appliesTo(p, 'authenticated'));
    if (!anyGrant(t.anon) && !anyGrant(t.authenticated)) {
      out.push(finding('rls-on-no-grants', name, `The API roles have no privileges on ${name}`,
        `RLS is on${apiPols.length ? ' and policies exist' : ''}, but anon and authenticated hold no table privileges, so every Data API request fails with "permission denied for table" (42501) before RLS is consulted. If your app needs this table, grant only the operations it uses; if it doesn't, this is the safe state.`,
        `-- Grant only what the app needs, then keep RLS policies in charge of rows:\ngrant select on ${name} to authenticated;\n-- grant insert, update on ${name} to authenticated;`));
      continue;
    }
    if (apiPols.length === 0 && (anyGrant(t.anon) || anyGrant(t.authenticated))) {
      out.push(finding('rls-on-no-policy', name, `${name} has RLS on and no policies, so the API sees nothing`,
        'Every read through the Data API returns no rows and every write fails. That is safe; if a screen in your app shows an empty list or a save silently fails, this is the usual cause, and the fix is a policy for the rows each user should see, not turning RLS off.',
        OWNER_POLICY(name)));
    }
  }

  for (const p of permissive) {
    const table = q(p.schema, p.table);
    const isStorage = p.schema === 'storage' && p.table === 'objects';
    const label = `"${p.name}" on ${table}`;
    const dropFix = `drop policy "${p.name}" on ${table};`;

    if (/user_meta_?data/i.test(`${p.using ?? ''} ${p.check ?? ''}`)) {
      out.push(finding('user-metadata', table, `Policy ${label} trusts user_metadata`,
        'Signed-in users can change their own user_metadata (supabase.auth.updateUser({ data })), so a policy that reads a role or a flag from it lets them grant themselves that role. Keep authorization data in app_metadata, which only the server can set, or in a table of your own protected by RLS.',
        `-- Read the role from app_metadata instead (set it only from the server), or from your own table:\n-- (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'`));
    }

    if (isStorage) {
      const writes = (['INSERT', 'UPDATE', 'DELETE'] as const).filter((c) => covers(p, c) && isTrue(rowCondition(p, c)));
      if (writes.length && appliesTo(p, 'anon')) {
        out.push(finding('storage-anon-write', 'storage.objects', `Policy ${label} lets anyone ${writes.join('/').toLowerCase()} files`,
          'The condition is simply true and the policy covers anonymous visitors, with no bucket_id or owner check, so it applies to every bucket in the project.',
          `${dropFix}\n-- Scope uploads to one bucket and to the signed-in user's own folder, for example:\ncreate policy "Users upload to their own folder" on storage.objects\n  for insert to authenticated\n  with check (bucket_id = '<bucket>' and (storage.foldername(name))[1] = (select auth.uid())::text);`));
      } else if (writes.length && appliesTo(p, 'authenticated')) {
        out.push(finding('storage-authenticated-write', 'storage.objects', `Policy ${label} lets any signed-in user ${writes.join('/').toLowerCase()} any file`,
          'The condition is simply true, so one user can overwrite or delete another user\'s files in every bucket.',
          `${dropFix}\n-- Scope it to a bucket and the owner, as in the example above.`));
      }
    } else {
      // A policy only matters for a role that holds the matching privilege
      // (since 30 Oct 2026 new Supabase tables start without grants), and a
      // RESTRICTIVE policy for the same role and command narrows it.
      const can = (role: 'anon' | 'authenticated', cmd: Cmd) => canUse(p, role, cmd);
      const writeAny = (['UPDATE', 'DELETE'] as const).filter((c) => covers(p, c));
      const anonWrites = writeAny.filter((c) => can('anon', c) && isTrue(rowCondition(p, c)));
      const authedWrites = writeAny.filter((c) => can('authenticated', c) && isOpenForSignedIn(rowCondition(p, c)));

      if (anonWrites.length) {
        out.push(finding('anon-write-any', table, `Policy ${label} lets anyone ${anonWrites.join(' and ').toLowerCase()} any row`,
          'The policy covers anonymous visitors, the anon role holds the privilege, and the condition is true, so anyone with your public key can change or delete every row in this table.',
          `${dropFix}\n-- Replace it with an owner check for signed-in users:\ncreate policy "Owners can update their rows" on ${table}\n  for update to authenticated\n  using ((select auth.uid()) = <owner_column>)\n  with check ((select auth.uid()) = <owner_column>);`));
      } else if (authedWrites.length) {
        out.push(finding('authenticated-write-any', table, `Policy ${label} lets any signed-in user ${authedWrites.join(' and ').toLowerCase()} any row`,
          'Its condition is true, or only checks that the caller is signed in, so one user can change or delete every other user\'s rows.',
          `${dropFix}\ncreate policy "Owners can update their rows" on ${table}\n  for update to authenticated\n  using ((select auth.uid()) = <owner_column>)\n  with check ((select auth.uid()) = <owner_column>);`));
      }

      if (covers(p, 'SELECT')) {
        const cond = rowCondition(p, 'SELECT');
        if (can('anon', 'SELECT') && isTrue(cond)) {
          out.push(finding('anon-read-all', table, `Policy ${label} makes every row public`,
            'Anyone with your public key can read the whole table. Leave it if the table is meant to be public (products, posts); otherwise replace it with an owner check.',
            `${dropFix}\n${OWNER_POLICY(table)}`));
        } else if (can('authenticated', 'SELECT') && isOpenForSignedIn(cond)) {
          out.push(finding('authenticated-read-all', table, `Policy ${label} lets any signed-in user read every row`,
            'Its condition is true, or only checks that the caller is signed in. If your app lets anyone create an account, anyone can read this table.',
            `${dropFix}\n${OWNER_POLICY(table)}`));
        }
      }

      if (covers(p, 'INSERT') && isTrue(rowCondition(p, 'INSERT'))) {
        if (can('anon', 'INSERT')) {
          out.push(finding('anon-insert-any', table, `Policy ${label} lets anyone insert any row`,
            'Fine for a public form if the table holds nothing your app trusts; add a CHECK on the columns, or move the insert behind a server function with rate limiting.'));
        } else if (can('authenticated', 'INSERT')) {
          out.push(finding('authenticated-insert-any', table, `Policy ${label} lets any signed-in user insert any row`,
            'With no condition, a user can insert rows that name someone else as the owner.',
            `${dropFix}\ncreate policy "Users insert their own rows" on ${table}\n  for insert to authenticated\n  with check ((select auth.uid()) = <owner_column>);`));
        }
      }

      // "... or auth.uid() is null": true for every anonymous request.
      const uidNullCmds = (['SELECT', 'INSERT', 'UPDATE', 'DELETE'] as const).filter(
        (c) => covers(p, c) && can('anon', c) && UID_IS_NULL.test(rowCondition(p, c) ?? '')
      );
      if (uidNullCmds.length) {
        out.push(finding('uid-is-null', table, `Policy ${label} lets every anonymous request through`,
          `Its condition accepts auth.uid() IS NULL, which is true for every request made with only your public key, so signed-out visitors pass it for ${uidNullCmds.join(', ').toLowerCase()}. Supabase's docs warn against this "fix" for policies that return nothing to signed-out users.`,
          `${dropFix}\n-- Keep only the owner condition, and give signed-out visitors their own policy if they need any rows:\n${OWNER_POLICY(table)}`));
      }
    }

    if (hasPerRowAuthCall(p.using) || hasPerRowAuthCall(p.check)) {
      out.push(finding('per-row-auth-call', table, `Policy ${label} calls auth functions per row`,
        'auth.uid() or auth.jwt() appears outside a (select …) wrapper, so on a large table Postgres may call it for every row it checks.',
        '-- In the policy, write (select auth.uid()) instead of auth.uid(), for example:\n-- using ((select auth.uid()) = user_id)'));
    }
  }

  for (const v of views) {
    if (v.security_invoker) continue;
    const name = q(v.schema, v.name);
    if (v.anon.select || v.authenticated.select) {
      out.push(finding('definer-view', name, `View ${name} bypasses RLS`,
        `It was created without security_invoker, so it reads its tables with its owner's rights, and ${v.anon.select ? 'anonymous visitors' : 'signed-in users'} can select from it through the API.`,
        `alter view ${name} set (security_invoker = true);\n-- Or, if the API should not reach it at all:\n-- revoke select on ${name} from anon, authenticated;`));
    }
  }

  for (const m of matviews) {
    const name = q(m.schema, m.name);
    if (m.anon.select || m.authenticated.select) {
      out.push(finding('materialized-view', name, `Materialized view ${name} is readable through the API`,
        `RLS cannot apply to a materialized view, so ${m.anon.select ? 'anyone with your public key' : 'every signed-in user'} reads all of it.`,
        `revoke select on ${name} from anon, authenticated;\n-- Or move it to a schema the API does not expose.`));
    }
  }

  for (const f of report.functions) {
    if (!f.security_definer) continue;
    const sig = `${q(f.schema, f.name)}(${f.args})`;
    if (f.anon_execute) {
      out.push(finding('definer-function-anon', sig, `Function ${sig} runs as its owner and anyone can call it`,
        `Anyone with your public key can call it at /rest/v1/rpc/${f.name}, and it runs with its owner's rights, so RLS does not limit what it returns or changes.`,
        `revoke execute on function ${sig} from public, anon;\n-- Grant it back only to the roles that need it:\n-- grant execute on function ${sig} to authenticated;`));
    } else if (f.authenticated_execute) {
      out.push(finding('definer-function-authenticated', sig, `Function ${sig} runs as its owner for any signed-in user`,
        'Check that the function itself verifies the caller (for example with auth.uid()) before it reads or changes anything.'));
    }
    if (!f.search_path_set) {
      out.push(finding('definer-search-path', sig, `Function ${sig} has no fixed search_path`,
        'A SECURITY DEFINER function should pin its search_path and use schema-qualified names.',
        `alter function ${sig} set search_path = '';\n-- Then write every table and function inside it with its schema: public.orders, not orders.`));
    }
  }

  for (const b of report.buckets) {
    if (b.public) {
      out.push(finding('public-bucket', `bucket ${b.id}`, `Bucket "${b.id}" is public`,
        'Anyone with a file\'s URL can download it without any policy being checked. Right for avatars and marketing images; wrong for documents, invoices or anything a user uploads privately.',
        `-- Make it private, then serve files with signed URLs (createSignedUrl):\nupdate storage.buckets set public = false where id = '${b.id.replace(/'/g, "''")}';`));
    }
  }

  const rank = (s: Severity) => SEVERITY_ORDER.indexOf(s);
  out.sort((a, b) => rank(a.severity) - rank(b.severity) || a.target.localeCompare(b.target));
  const counts = { critical: 0, high: 0, review: 0, info: 0 } as Record<Severity, number>;
  for (const f of out) counts[f.severity]++;

  return {
    findings: out,
    counts,
    scanned: {
      tables: tables.length,
      views: views.length + matviews.length,
      policies: report.policies.length,
      functions: report.functions.length,
      buckets: report.buckets.length,
    },
  };
}

/** Pull the report out of whatever was pasted: the bare JSON, or JSON wrapped in quotes or a table cell. */
export function parseReport(input: string): { report?: Report; error?: string } {
  const text = input.trim();
  if (!text) return { error: 'Paste the result of the query first.' };
  const candidates: string[] = [text];
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end > start) candidates.push(text.slice(start, end + 1));
  for (const c of candidates) {
    try {
      let value: unknown = JSON.parse(c);
      if (typeof value === 'string') value = JSON.parse(value);
      if (Array.isArray(value) && value.length === 1) value = value[0];
      if (value && typeof value === 'object' && 'report' in value) value = (value as { report: unknown }).report;
      if (typeof value === 'string') value = JSON.parse(value);
      const r = value as Partial<Report>;
      if (r && r.tool === 'devorax-supabase-rls-check' && Array.isArray(r.relations) && Array.isArray(r.policies)) {
        return {
          report: {
            tool: r.tool,
            version: r.version ?? 1,
            relations: r.relations,
            policies: r.policies.map((p) => ({ ...p, roles: Array.isArray(p.roles) ? p.roles : [] })),
            functions: Array.isArray(r.functions) ? r.functions : [],
            buckets: Array.isArray(r.buckets) ? r.buckets : [],
          },
        };
      }
    } catch {
      // try the next candidate
    }
  }
  return {
    error:
      'That does not look like the output of the query on this page. Run the query in the Supabase SQL editor, copy the single value in the "report" column, and paste all of it here.',
  };
}
