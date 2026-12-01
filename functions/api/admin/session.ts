import { json, options, requireAdmin, type Env, type PageContext } from '../../_types';

export const onRequestOptions = () => options();
export const onRequestGet = async ({ request, env }: PageContext) => json({ authenticated: await requireAdmin(request, env) }, (await requireAdmin(request, env)) ? 200 : 401);
export const onRequest: PagesFunction<Env> = async (context) => context.request.method === 'OPTIONS' ? options() : onRequestGet(context);
