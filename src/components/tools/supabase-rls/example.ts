import type { Report } from './analyze';

/**
 * An example report for the "Try it with example data" button: the output of
 * the checker's query on a deliberately misconfigured test database (made up
 * for this page, not anyone's project), so a visitor can see what the results
 * look like before running anything.
 */
export const EXAMPLE_REPORT: Report = {
  "tool": "devorax-supabase-rls-check",
  "version": 1,
  "relations": [
    {
      "schema": "public",
      "name": "admin_notes",
      "kind": "table",
      "rls_enabled": true,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      },
      "authenticated": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      }
    },
    {
      "schema": "public",
      "name": "internal_audit",
      "kind": "table",
      "rls_enabled": false,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": false,
        "insert": false,
        "update": false,
        "delete": false
      },
      "authenticated": {
        "select": false,
        "insert": false,
        "update": false,
        "delete": false
      }
    },
    {
      "schema": "public",
      "name": "invoices",
      "kind": "table",
      "rls_enabled": true,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      },
      "authenticated": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      }
    },
    {
      "schema": "public",
      "name": "leads",
      "kind": "table",
      "rls_enabled": true,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      },
      "authenticated": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      }
    },
    {
      "schema": "public",
      "name": "messages",
      "kind": "table",
      "rls_enabled": true,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      },
      "authenticated": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      }
    },
    {
      "schema": "public",
      "name": "new_feature",
      "kind": "table",
      "rls_enabled": true,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": false,
        "insert": false,
        "update": false,
        "delete": false
      },
      "authenticated": {
        "select": false,
        "insert": false,
        "update": false,
        "delete": false
      }
    },
    {
      "schema": "public",
      "name": "order_summary",
      "kind": "view",
      "rls_enabled": false,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      },
      "authenticated": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      }
    },
    {
      "schema": "public",
      "name": "orders",
      "kind": "table",
      "rls_enabled": false,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      },
      "authenticated": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      }
    },
    {
      "schema": "public",
      "name": "product_stats",
      "kind": "materialized_view",
      "rls_enabled": false,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      },
      "authenticated": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      }
    },
    {
      "schema": "public",
      "name": "products",
      "kind": "table",
      "rls_enabled": true,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      },
      "authenticated": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      }
    },
    {
      "schema": "public",
      "name": "profiles",
      "kind": "table",
      "rls_enabled": true,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      },
      "authenticated": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      }
    },
    {
      "schema": "public",
      "name": "safe_profiles",
      "kind": "view",
      "rls_enabled": false,
      "rls_forced": false,
      "security_invoker": true,
      "anon": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      },
      "authenticated": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      }
    },
    {
      "schema": "public",
      "name": "teams",
      "kind": "table",
      "rls_enabled": true,
      "rls_forced": false,
      "security_invoker": false,
      "anon": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      },
      "authenticated": {
        "select": true,
        "insert": true,
        "update": true,
        "delete": true
      }
    }
  ],
  "policies": [
    {
      "schema": "public",
      "table": "admin_notes",
      "name": "authenticated full access",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "command": "ALL",
      "using": "true",
      "check": "true"
    },
    {
      "schema": "public",
      "table": "invoices",
      "name": "insert own",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "command": "INSERT",
      "using": null,
      "check": "(auth.uid() = user_id)"
    },
    {
      "schema": "public",
      "table": "invoices",
      "name": "logged in can read",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "command": "SELECT",
      "using": "(auth.role() = 'authenticated'::text)",
      "check": null
    },
    {
      "schema": "public",
      "table": "leads",
      "name": "anyone can submit",
      "permissive": "PERMISSIVE",
      "roles": [
        "anon"
      ],
      "command": "INSERT",
      "using": null,
      "check": "true"
    },
    {
      "schema": "public",
      "table": "new_feature",
      "name": "own rows",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "command": "SELECT",
      "using": "(( SELECT auth.uid() AS uid) = owner)",
      "check": null
    },
    {
      "schema": "public",
      "table": "products",
      "name": "public catalogue",
      "permissive": "PERMISSIVE",
      "roles": [
        "public"
      ],
      "command": "SELECT",
      "using": "true",
      "check": null
    },
    {
      "schema": "public",
      "table": "profiles",
      "name": "read own profile",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "command": "SELECT",
      "using": "(( SELECT auth.uid() AS uid) = id)",
      "check": null
    },
    {
      "schema": "public",
      "table": "profiles",
      "name": "update own profile",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "command": "UPDATE",
      "using": "(( SELECT auth.uid() AS uid) = id)",
      "check": "(( SELECT auth.uid() AS uid) = id)"
    },
    {
      "schema": "public",
      "table": "teams",
      "name": "admins manage teams",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "command": "ALL",
      "using": "(((auth.jwt() -> 'user_metadata'::text) ->> 'role'::text) = 'admin'::text)",
      "check": null
    },
    {
      "schema": "storage",
      "table": "objects",
      "name": "anyone can upload",
      "permissive": "PERMISSIVE",
      "roles": [
        "anon"
      ],
      "command": "INSERT",
      "using": null,
      "check": "true"
    },
    {
      "schema": "storage",
      "table": "objects",
      "name": "owners read own files",
      "permissive": "PERMISSIVE",
      "roles": [
        "authenticated"
      ],
      "command": "SELECT",
      "using": "(( SELECT auth.uid() AS uid) = owner)",
      "check": null
    }
  ],
  "functions": [
    {
      "schema": "public",
      "name": "get_all_emails",
      "args": "",
      "security_definer": true,
      "search_path_set": false,
      "anon_execute": true,
      "authenticated_execute": true
    },
    {
      "schema": "public",
      "name": "plain_fn",
      "args": "",
      "security_definer": false,
      "search_path_set": false,
      "anon_execute": true,
      "authenticated_execute": true
    },
    {
      "schema": "public",
      "name": "safe_fn",
      "args": "",
      "security_definer": true,
      "search_path_set": true,
      "anon_execute": true,
      "authenticated_execute": true
    }
  ],
  "buckets": [
    {
      "id": "avatars",
      "public": true
    },
    {
      "id": "invoices",
      "public": true
    },
    {
      "id": "private-docs",
      "public": false
    }
  ]
};
