import { json, options, requireAdmin, type Env, type PageContext } from '../../_types';

type Item = { id: string; title?: string; name?: string; description?: string; icon?: string; location?: string; imageUrl?: string; isVisible?: boolean };

export const onRequestOptions = () => options();
export const onRequestPut = async ({ request, env }: PageContext): Promise<Response> => {
  if (!(await requireAdmin(request, env))) return json({ error: 'Not authorized.' }, 401);
  try {
    const body = await request.json() as { settings: Record<string, string>; hero: { heading: string; description: string }; about: { eyebrow: string; heading: string; description: string; scope: string[] }; vision: string; mission: string; objectives: string[]; principles: string[]; products: Item[]; projects: Item[]; clients: Item[]; gallery: Item[] };
    const values: Record<string, string> = { ...body.settings, hero_heading: body.hero.heading, hero_description: body.hero.description, about_eyebrow: body.about.eyebrow, about_heading: body.about.heading, about_description: body.about.description, about_scope: JSON.stringify(body.about.scope), vision: body.vision, mission: body.mission, objectives: JSON.stringify(body.objectives), principles: JSON.stringify(body.principles) };
    for (const [key, value] of Object.entries(values)) await env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, value).run();
    for (const [kind, collection] of [['product', body.products], ['project', body.projects], ['client', body.clients], ['gallery', body.gallery] ] as Array<[string, Item[]]>) {
      for (const [index, item] of collection.entries()) await env.DB.prepare('INSERT INTO content_items (id, kind, title, description, icon, location, image_url, is_visible, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET title = excluded.title, description = excluded.description, icon = excluded.icon, location = excluded.location, image_url = excluded.image_url, is_visible = excluded.is_visible, display_order = excluded.display_order').bind(item.id, kind, item.name ?? item.title ?? '', item.description ?? '', item.icon ?? '', item.location ?? '', item.imageUrl ?? '', item.isVisible === false ? 0 : 1, index).run();
    }
    return json({ ok: true });
  } catch {
    return json({ error: 'Changes could not be saved.' }, 500);
  }
};
export const onRequest: PagesFunction<Env> = async (context) => context.request.method === 'OPTIONS' ? options() : context.request.method === 'PUT' ? onRequestPut(context) : json({ error: 'Method not allowed.' }, 405);
