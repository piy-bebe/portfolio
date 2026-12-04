import { NextResponse, type NextRequest } from 'next/server';

const COOKIE_NAME = 'admin_token';
const LOGIN_PATH = '/admin/login';

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === LOGIN_PATH) {
    return NextResponse.next();
  }

  if (!req.cookies.has(COOKIE_NAME)) {
    const url = req.nextUrl.clone();
    url.pathname = LOGIN_PATH;
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
