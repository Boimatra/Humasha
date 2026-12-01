import { json, options, requireAdmin, type Env, type PageContext } from '../../_types';

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']);
export const onRequestOptions = () => options();
export const onRequestPost = async ({ request, env }: PageContext): Promise<Response> => {
  if (!(await requireAdmin(request, env))) return json({ error: 'Not authorized.' }, 401);
  try {
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || file.size > 5 * 1024 * 1024 || !allowedTypes.has(file.type)) return json({ error: 'Use a JPG, PNG, WebP, or SVG image up to 5 MB.' }, 400);
    const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
    const key = `media/${crypto.randomUUID()}.${extension}`;
    await env.MEDIA_BUCKET.put(key, file.stream(), { httpMetadata: { contentType: file.type, cacheControl: 'public, max-age=31536000, immutable' } });
    const url = env.MEDIA_PUBLIC_URL ? `${env.MEDIA_PUBLIC_URL.replace(/\/$/, '')}/${key}` : `/media/${key}`;
    return json({ url, key });
  } catch {
    return json({ error: 'Upload could not be completed.' }, 500);
  }
};
export const onRequest: PagesFunction<Env> = async (context) => context.request.method === 'OPTIONS' ? options() : onRequestPost(context);
