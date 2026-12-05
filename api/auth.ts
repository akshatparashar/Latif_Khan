import type { VercelRequest, VercelResponse } from '@vercel/node';
import { checkPassword, isAdmin, setSession, clearSession } from './_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ admin: isAdmin(req) });
  if (req.method === 'POST') {
    if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD is not set on the server.' });
    if (!checkPassword(req.body?.password)) {
      await new Promise((r) => setTimeout(r, 800));
      return res.status(401).json({ error: 'That password is not right. Please try again.' });
    }
    setSession(req, res);
    return res.status(200).json({ admin: true });
  }
  if (req.method === 'DELETE') {
    clearSession(req, res);
    return res.status(200).json({ admin: false });
  }
  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
