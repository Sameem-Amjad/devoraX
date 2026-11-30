import type { ComponentType } from 'react';
import { SupabaseRlsChecker } from './supabase-rls/checker';
import { StoreReadinessCheck } from './store-readiness/checker';

/**
 * The client component behind each tool, by its slug in data/tools.ts. A slug
 * with data but no component (or the reverse) renders a 404 rather than an
 * empty page.
 */
export const TOOL_COMPONENTS: Record<string, ComponentType> = {
  'supabase-rls-checker': SupabaseRlsChecker,
  'app-store-readiness-check': StoreReadinessCheck,
};
