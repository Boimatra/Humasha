import { json, options, type Env, type PageContext } from '../_types';

type StoredItem = { id: string; kind: string; title: string; description: string; icon: string; location: string; image_url: string; is_visible: number; display_order: number };

export const onRequestOptions = () => options();

export const onRequestGet = async ({ env }: PageContext): Promise<Response> => {
  try {
    const [settingsResult, itemsResult] = await Promise.all([
      env.DB.prepare('SELECT key, value FROM settings').all<{ key: string; value: string }>(),
      env.DB.prepare('SELECT id, kind, title, description, icon, location, image_url, is_visible, display_order FROM content_items WHERE is_visible = 1 ORDER BY kind, display_order ASC').all<StoredItem>(),
    ]);
    const settings = Object.fromEntries(settingsResult.results.map((row) => [row.key, row.value]));
    const items = itemsResult.results;
    const byKind = (kind: string) => items.filter((item) => item.kind === kind).map((item) => ({ id: item.id, title: item.title, name: item.title, description: item.description, icon: item.icon, location: item.location, imageUrl: item.image_url, isVisible: Boolean(item.is_visible) }));
    return json({ settings, hero: { heading: settings.hero_heading, description: settings.hero_description }, about: { eyebrow: settings.about_eyebrow, heading: settings.about_heading, description: settings.about_description, scope: JSON.parse(settings.about_scope ?? '[]') }, vision: settings.vision, mission: settings.mission, objectives: JSON.parse(settings.objectives ?? '[]'), principles: JSON.parse(settings.principles ?? '[]'), products: byKind('product'), projects: byKind('project'), clients: byKind('client'), gallery: byKind('gallery') });
  } catch {
    return json({ error: 'Content is not available.' }, 503);
  }
};

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method === 'OPTIONS') return options();
  if (context.request.method === 'GET') return onRequestGet(context);
  return json({ error: 'Method not allowed.' }, 405);
};
