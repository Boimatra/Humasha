export interface Env {
  DB: D1Database;
  MEDIA_BUCKET: R2Bucket;
  SESSION_SECRET: string;
  MEDIA_PUBLIC_URL?: string;
}

export type PageContext = { request: Request; env: Env };

export const corsHeaders = {
  'Access-Control-Allow-Origin': 'same-origin',
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'content-type': 'application/json; charset=utf-8' },
  });
}

export function options(): Response {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function derivePassword(password: string, salt: string): Promise<string> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 120000, hash: 'SHA-256' }, material, 256);
  return Array.from(new Uint8Array(bits)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function cookieValue(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie') ?? '';
  const match = header.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

export async function requireAdmin(request: Request, env: Env): Promise<boolean> {
  const token = cookieValue(request, 'hgw_session');
  if (!token) return false;
  const tokenHash = await sha256(`${env.SESSION_SECRET}:${token}`);
  const result = await env.DB.prepare('SELECT id FROM admin_sessions WHERE token_hash = ? AND expires_at > datetime(\'now\')').bind(tokenHash).first();
  return Boolean(result);
}

export function sessionCookie(token: string, maxAge = 60 * 60 * 12): string {
  return `hgw_session=${encodeURIComponent(token)}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Strict`;
}
