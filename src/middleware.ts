import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { canAccessRoute } from '@/lib/auth/server-auth';

export async function middleware(request: NextRequest) {
  // First run the existing Supabase session update logic
  const sessionResponse = await updateSession(request);

  // Then enforce RBAC route protection (if applicable)
  const rbacResponse = await canAccessRoute(request);
  if (rbacResponse) {
    return rbacResponse;
  }

  // If no RBAC restriction, return the original session response
  return sessionResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
