/**
 * The query the Supabase RLS checker asks a visitor to run in their Supabase
 * SQL editor. It reads catalog metadata only (pg_class, pg_policies, pg_proc,
 * privileges, storage.buckets) and returns one JSON value; it reads no rows of
 * the visitor's own tables and changes nothing.
 *
 * Tested on 30 Nov 2026 against PostgreSQL 18 with Supabase's roles, default
 * grants, auth functions and storage tables recreated locally. Every catalog
 * column it uses exists from Postgres 11 on (pg_policies.permissive from 10,
 * pg_proc.prokind from 11); the security_invoker view option needs 15, and on
 * older servers the check simply reports it as unset. If you change the query,
 * re-run that test: analyze.ts reads exactly these field names. v2 (30 Nov
 * 2026, after QA): column-level grants count as grants, and trigger functions
 * are left out because they can't be called through /rest/v1/rpc.
 */
export const RLS_CHECK_SQL = `-- DevoraX Supabase RLS check (v2). Reads catalog metadata only: table names,
-- RLS flags, policies, grants, function settings and bucket flags. It reads no
-- rows from your tables and changes nothing. Add any other schema you expose
-- through the Data API to the list on the next line.
with exposed(schema_name) as (values ('public')),
rels as (
  select n.nspname as schema, c.relname as name, c.oid, c.relkind,
         c.relrowsecurity as rls_enabled, c.relforcerowsecurity as rls_forced,
         coalesce(array_to_string(c.reloptions, ','), '') as options
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in (select schema_name from exposed)
    and c.relkind in ('r', 'p', 'v', 'm', 'f')
    and not exists (select 1 from pg_depend d where d.objid = c.oid and d.deptype = 'e')
)
select json_build_object(
  'tool', 'devorax-supabase-rls-check',
  'version', 2,
  'relations', (
    select coalesce(json_agg(json_build_object(
      'schema', r.schema, 'name', r.name,
      'kind', case r.relkind when 'v' then 'view' when 'm' then 'materialized_view' when 'f' then 'foreign_table' else 'table' end,
      'rls_enabled', r.rls_enabled, 'rls_forced', r.rls_forced,
      'security_invoker', r.options ~* 'security_invoker=(true|on|yes|1)',
      'anon', json_build_object(
        'select', (has_table_privilege('anon', r.oid, 'SELECT') or has_any_column_privilege('anon', r.oid, 'SELECT')),
        'insert', (has_table_privilege('anon', r.oid, 'INSERT') or has_any_column_privilege('anon', r.oid, 'INSERT')),
        'update', (has_table_privilege('anon', r.oid, 'UPDATE') or has_any_column_privilege('anon', r.oid, 'UPDATE')),
        'delete', has_table_privilege('anon', r.oid, 'DELETE')),
      'authenticated', json_build_object(
        'select', (has_table_privilege('authenticated', r.oid, 'SELECT') or has_any_column_privilege('authenticated', r.oid, 'SELECT')),
        'insert', (has_table_privilege('authenticated', r.oid, 'INSERT') or has_any_column_privilege('authenticated', r.oid, 'INSERT')),
        'update', (has_table_privilege('authenticated', r.oid, 'UPDATE') or has_any_column_privilege('authenticated', r.oid, 'UPDATE')),
        'delete', has_table_privilege('authenticated', r.oid, 'DELETE'))
    ) order by r.schema, r.name), '[]'::json)
    from rels r
  ),
  'policies', (
    select coalesce(json_agg(json_build_object(
      'schema', p.schemaname, 'table', p.tablename, 'name', p.policyname,
      'permissive', p.permissive, 'roles', p.roles, 'command', p.cmd,
      'using', p.qual, 'check', p.with_check
    ) order by p.schemaname, p.tablename, p.policyname), '[]'::json)
    from pg_policies p
    where p.schemaname in (select schema_name from exposed)
       or (p.schemaname = 'storage' and p.tablename = 'objects')
  ),
  'functions', (
    select coalesce(json_agg(json_build_object(
      'schema', n.nspname, 'name', f.proname,
      'args', pg_get_function_identity_arguments(f.oid),
      'security_definer', f.prosecdef,
      'search_path_set', coalesce(array_to_string(f.proconfig, ',') ~ 'search_path=', false),
      'anon_execute', has_function_privilege('anon', f.oid, 'EXECUTE'),
      'authenticated_execute', has_function_privilege('authenticated', f.oid, 'EXECUTE')
    ) order by n.nspname, f.proname), '[]'::json)
    from pg_proc f
    join pg_namespace n on n.oid = f.pronamespace
    where n.nspname in (select schema_name from exposed)
      and f.prokind = 'f'
      -- Trigger functions can't be called through /rest/v1/rpc, so they are left out.
      and f.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
      and not exists (select 1 from pg_depend d where d.objid = f.oid and d.deptype = 'e')
  ),
  'buckets', (
    select coalesce(json_agg(json_build_object('id', b.id, 'public', b.public) order by b.id), '[]'::json)
    from storage.buckets b
  )
) as report;
`;
