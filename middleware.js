import { NextResponse } from 'next/server';

export function middleware(request) {
  const path = request.nextUrl.pathname;

  // Check if target is a page that requires login
  const isProtectedPath = path.startsWith('/profile') || path.startsWith('/admin');
  const session = request.cookies.get('session')?.value;

  if (isProtectedPath && !session) {
    // Redirect to homepage if no session cookie is present
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/profile/:path*', '/admin/:path*'],
};
