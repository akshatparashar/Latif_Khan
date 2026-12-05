// JSON store. Production: Upstash Redis REST (Vercel Marketplace sets
// KV_REST_API_URL / KV_REST_API_TOKEN). Local dev: .data/db.json.
import { promises as fs } from 'node:fs';
import path from 'node:path';

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const FILE = path.join(process.cwd(), '.data', 'db.json');
const remote = Boolean(URL_ && TOKEN);

async function redis(...args: string[]): Promise<unknown> {
  const res = await fetch(URL_!, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  const json = (await res.json()) as { result?: unknown; error?: string };
  if (json.error) throw new Error(json.error);
  return json.result;
}

async function readFile(): Promise<Record<string, unknown>> {
  try { return JSON.parse(await fs.readFile(FILE, 'utf8')); } catch { return {}; }
}

export async function getJSON<T>(key: string, fallback: T): Promise<T> {
  if (remote) {
    const raw = (await redis('GET', key)) as string | null;
    return raw ? (JSON.parse(raw) as T) : fallback;
  }
  return ((await readFile())[key] as T) ?? fallback;
}

export async function setJSON(key: string, value: unknown): Promise<void> {
  if (remote) { await redis('SET', key, JSON.stringify(value)); return; }
  if (process.env.VERCEL) throw new Error('Storage is not configured. Add Upstash Redis to the Vercel project.');
  const db = await readFile();
  db[key] = value;
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(db, null, 2));
}
