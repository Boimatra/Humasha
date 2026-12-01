import { derivePassword, json, options, type Env, type PageContext } from '../../_types';

export const onRequestOptions = () => options();
export const onRequestPost = async ({ request, env }: PageContext): Promise<Response> => {
  try {
    const count = await env.DB.prepare('SELECT COUNT(*) as count FROM admin_users').first<{ count: number }>();
    if (count?.count) return json({ error: 'Setup is already complete.' }, 409);
    const body = await request.json() as { email?: string; password?: string };
    if (!body.email || !body.password || body.password.length < 12) return json({ error: 'Use an email and a password with at least 12 characters.' }, 400);
    const salt = crypto.randomUUID();
    const passwordHash = `${salt}:${await derivePassword(body.password, salt)}`;
    await env.DB.prepare('INSERT INTO admin_users (id, email, password_hash) VALUES (?, ?, ?)').bind(crypto.randomUUID(), body.email.trim(), passwordHash).run();
    return json({ ok: true });
  } catch {
    return json({ error: 'Setup could not be completed.' }, 500);
  }
};
export const onRequest: PagesFunction<Env> = async (context) => context.request.method === 'OPTIONS' ? options() : onRequestPost(context);
