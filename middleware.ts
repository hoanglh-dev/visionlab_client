import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Get the path of the request
  const path = request.nextUrl.pathname;
  
  // Define public paths that don't require authentication
  const isPublicPath = 
    path === '/admin/login' || 
    !path.startsWith('/admin');
  
  // Get the token from cookies
  const token = request.cookies.get('token')?.value || '';
  
  // Handle data fetching requests differently to prevent unnecessary redirects
  const isDataRequest = request.nextUrl.pathname.includes('/_next/data/');
  if (isDataRequest) {
    return NextResponse.next();
  }
  
  // If the path is an admin route (except login) and there's no token, redirect to login
  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }
  
  // If user is already logged in and trying to access login page, redirect to dashboard
  if (path === '/admin/login' && token) {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }
  
  // Continue with the request otherwise
  return NextResponse.next();
}

// Configure the middleware to run only on admin routes
export const config = {
  matcher: [
    '/admin/:path*',
  ],
}; 