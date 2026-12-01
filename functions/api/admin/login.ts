import { derivePassword, json, options, sessionCookie, sha256, type Env, type PageContext } from '../../_types';

export const onRequestOptions = () => options();

export const onRequestPost = async ({ request, env }: PageContext): Promise<Response> => {
  try {
    const body = await request.json() as { email?: string; password?: string };
    if (!body.email || !body.password) return json({ error: 'Sign-in failed.' }, 400);
    const user = await env.DB.prepare('SELECT id, password_hash FROM admin_users WHERE email = ? COLLATE NOCASE').bind(body.email.trim()).first<{ id: string; password_hash: string }>();
    if (!user) return json({ error: 'Sign-in failed.' }, 401);
    const [salt, expected] = user.password_hash.split(':');
    const actual = await derivePassword(body.password, salt);
    if (!expected || actual !== expected) return json({ error: 'Sign-in failed.' }, 401);
    const token = crypto.randomUUID();
    const tokenHash = await sha256(`${env.SESSION_SECRET}:${token}`);
    await env.DB.prepare("INSERT INTO admin_sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, datetime('now', '+12 hours'))").bind(crypto.randomUUID(), user.id, tokenHash).run();
    return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json', 'Set-Cookie': sessionCookie(token), ...{ 'Access-Control-Allow-Origin': 'same-origin', 'Access-Control-Allow-Credentials': 'true' } } });
  } catch {
    return json({ error: 'Sign-in failed.' }, 500);
  }
};

export const onRequest: PagesFunction<Env> = async (context) => context.request.method === 'OPTIONS' ? options() : onRequestPost(context);
