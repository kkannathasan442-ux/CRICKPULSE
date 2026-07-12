// src/lib/auth/permissions.ts
import { supabaseClient } from '@/lib/supabaseClient';
import { getUserRoles } from '@/lib/auth/server-auth';

/** Ensure a request has an authenticated user */
export async function requireAuth(): Promise<string> {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session?.user) {
    throw new Error('Unauthenticated');
  }
  return session.user.id;
}

/** Require a specific role */
export async function requireRole(requiredRole: string): Promise<void> {
  const userId = await requireAuth();
  const roles = await getUserRoles(userId);
  if (!roles.includes(requiredRole)) {
    throw new Error(`Missing required role: ${requiredRole}`);
  }
}

/** Require any of the listed roles */
export async function requireAnyRole(allowedRoles: string[]): Promise<void> {
  const userId = await requireAuth();
  const roles = await getUserRoles(userId);
  const ok = allowedRoles.some(r => roles.includes(r));
  if (!ok) {
    throw new Error(`Missing any of required roles: ${allowedRoles.join(', ')}`);
  }
}

/** Convenience wrappers */
export const requireAdmin = () => requireAnyRole(['admin', 'super_admin']);
export const requireScorer = () => requireAnyRole(['scorer', 'admin', 'super_admin']);
