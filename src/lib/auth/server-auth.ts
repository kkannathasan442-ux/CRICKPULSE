// src/lib/auth/server-auth.ts
import { NextRequest, NextResponse } from 'next/server';
import { supabaseClient } from '@/lib/supabaseClient';

/** Get Supabase session (mirrors existing updateSession logic) */
export async function getSession(request: NextRequest) {
  const response = await fetch(request.nextUrl.toString(), {
    method: request.method,
    headers: request.headers,
    body: request.body,
  });
  return response;
}

/** Retrieve roles for a given user UUID via RPC helper */
export async function getUserRoles(userId: string): Promise<string[]> {
  const { data, error } = await supabaseClient.rpc('get_user_roles', { user_uuid: userId });
  if (error) {
    console.error('Failed to fetch user roles', error);
    return [];
  }
  return data as string[];
}

/** Simple route guard – map of protected prefixes to required role(s) */
const routeRoleMap: Record<string, string | string[]> = {
  '/admin': 'admin',
  '/api/tournaments': 'admin',
  '/api/match': ['admin', 'scorer'],
  '/match': ['admin', 'scorer'], // edit routes under match will be checked later
};

export async function canAccessRoute(request: NextRequest): Promise<NextResponse | null> {
  const path = request.nextUrl.pathname;
  const entry = Object.entries(routeRoleMap).find(([prefix]) => path.startsWith(prefix));
  if (!entry) return null; // no restriction
  const [_prefix, required] = entry;
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session?.user) return NextResponse.redirect(new URL('/login', request.url));
  const roles = await getUserRoles(session.user.id);
  const hasAccess = Array.isArray(required)
    ? required.some(r => roles.includes(r))
    : roles.includes(required as string);
  if (!hasAccess) return NextResponse.redirect(new URL('/unauthorized', request.url));
  return null;
}

export function isProtectedPath(path: string): boolean {
  return Object.keys(routeRoleMap).some(prefix => path.startsWith(prefix));
}
