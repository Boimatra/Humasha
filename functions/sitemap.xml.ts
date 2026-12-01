export const onRequestGet: PagesFunction = ({ request }) => {
  const origin = new URL(request.url).origin;
  const urls = ['', '/#about', '/#products', '/#projects', '/#clients', '/#contact'];
  const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((path) => `<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>`;
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
