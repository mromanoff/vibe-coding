import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySession } from './lib/auth';

const publicRoutes = ['/signin', '/signup'];
const authRoutes = ['/signin', '/signup'];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isPublicRoute = publicRoutes.includes(path);
  const isAuthRoute = authRoutes.includes(path);

  const session = await verifySession();

  // Redirect to signin if not authenticated and trying to access protected route
  if (!isPublicRoute && !session) {
    return NextResponse.redirect(new URL('/signin', request.url));
  }

  // Redirect to dashboard if authenticated and trying to access auth routes
  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|public).*)'],
};
