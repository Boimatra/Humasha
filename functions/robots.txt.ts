export const onRequestGet: PagesFunction = ({ request }) => {
  const origin = new URL(request.url).origin;
  return new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${origin}/sitemap.xml`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
