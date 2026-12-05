// One manager, one password (ADMIN_PASSWORD). Login sets an HttpOnly
// cookie "<expiry>.<hmac>" checked on every write.
import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const COOKIE = 'lmw_session';
const WEEK = 7 * 24 * 3600;
const secret = () => process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || '';
const sign = (v: string) => crypto.createHmac('sha256', secret()).update(v).digest('base64url');
const sha = (v: string) => crypto.createHash('sha256').update(v).digest();

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function checkPassword(given: unknown): boolean {
  const real = process.env.ADMIN_PASSWORD;
  return Boolean(real) && crypto.timingSafeEqual(sha(String(given ?? '')), sha(real!));
}

function readCookie(req: VercelRequest) {
  const hit = (req.headers.cookie ?? '').split(';').map((s) => s.trim()).find((s) => s.startsWith(COOKIE + '='));
  return hit ? decodeURIComponent(hit.slice(COOKIE.length + 1)) : '';
}

export function isAdmin(req: VercelRequest): boolean {
  if (!secret()) return false;
  const [exp, sig] = readCookie(req).split('.');
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, sign(exp));
}

const flags = (req: VercelRequest) =>
  `Path=/; HttpOnly; SameSite=Strict${/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? '') ? '' : '; Secure'}`;

export function setSession(req: VercelRequest, res: VercelResponse) {
  const exp = String(Math.floor(Date.now() / 1000) + WEEK);
  res.setHeader('Set-Cookie', `${COOKIE}=${exp}.${sign(exp)}; Max-Age=${WEEK}; ${flags(req)}`);
}

export function clearSession(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Max-Age=0; ${flags(req)}`);
}
