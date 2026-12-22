import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { middleware } from './middleware';

const run = (url: string, token?: string) =>
  middleware(new NextRequest(url, { headers: token ? { cookie: `token=${token}` } : {} }));

describe('admin middleware', () => {
  it('redirects unauthenticated admin pages to login', () => {
    const res = run('http://localhost:3000/admin/dashboard');

    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe('http://localhost:3000/admin/login');
  });

  it('lets a request with a token through', () => {
    const res = run('http://localhost:3000/admin/dashboard', 'signed-token');

    expect(res.headers.get('location')).toBeNull();
    expect(res.headers.get('x-middleware-next')).toBe('1');
  });

  it('does not bounce a token-holder away from the login page', () => {
    const res = run('http://localhost:3000/admin/login', 'signed-token');

    expect(res.headers.get('location')).toBeNull();
    expect(res.headers.get('x-middleware-next')).toBe('1');
  });

  it('leaves public pages alone', () => {
    const res = run('http://localhost:3000/publication');

    expect(res.headers.get('location')).toBeNull();
    expect(res.headers.get('x-middleware-next')).toBe('1');
  });
});
