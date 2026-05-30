'use strict';

const REFRESH_COOKIE = 'refreshToken';
const ACCESS_COOKIE = 'accessToken';

const isProd = () => process.env.NODE_ENV === 'production';

const base = () => ({
  httpOnly: true, // not readable by JavaScript -> protects against XSS token theft
  secure: isProd(), // HTTPS-only in production
  sameSite: isProd() ? 'none' : 'lax', // 'none' (cross-site) requires secure:true
});

const refreshCookieOptions = (expiresAt) => ({
  ...base(),
  path: '/api/auth',
  ...(expiresAt ? { expires: expiresAt } : {}),
});

const accessCookieOptions = (expiresAt) => ({
  ...base(),
  path: '/',
  ...(expiresAt ? { expires: expiresAt } : {}),
});

const clearRefreshCookie = (res) => res.clearCookie(REFRESH_COOKIE, { ...base(), path: '/api/auth' });
const clearAccessCookie = (res) => res.clearCookie(ACCESS_COOKIE, { ...base(), path: '/' });

module.exports = {
  REFRESH_COOKIE,
  ACCESS_COOKIE,
  refreshCookieOptions,
  accessCookieOptions,
  clearRefreshCookie,
  clearAccessCookie,
};
