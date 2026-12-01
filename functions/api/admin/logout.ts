import { cookieValue, options, sha256, type Env, type PageContext } from '../../_types';

export const onRequestOptions = () => options();
export const onRequestPost = async ({ request, env }: PageContext): Promise<Response> => {
  const token = cookieValue(request, 'hgw_session');
  if (token) await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(await sha256(`${env.SESSION_SECRET}:${token}`)).run();
  return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json', 'Set-Cookie': 'hgw_session=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict', ...{ 'Access-Control-Allow-Origin': 'same-origin', 'Access-Control-Allow-Credentials': 'true' } } });
};
export const onRequest: PagesFunction<Env> = async (context) => context.request.method === 'OPTIONS' ? options() : onRequestPost(context);
