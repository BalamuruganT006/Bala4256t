import { defineConfig } from 'vite';

// Vercel supplies the stable project domain at build time. SITE_URL supports
// custom domains without putting deployment-specific URLs in the source.
const hostname = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const configuredUrl = process.env.SITE_URL || (hostname ? `https://${hostname}` : '');
let siteUrl = '';
if (configuredUrl) {
  const parsed = new URL(configuredUrl);
  if (!['https:', 'http:'].includes(parsed.protocol)) {
    throw new Error('SITE_URL must be an HTTP or HTTPS URL.');
  }
  siteUrl = `${parsed.origin}/`;
}
const isPreview = process.env.VERCEL_ENV === 'preview';

export default defineConfig({
  plugins: [
    {
      name: 'portfolio-production-metadata',
      transformIndexHtml(html) {
        const tags = [];
        if (siteUrl) {
          html = html.replace('content="/og.png"', `content="${siteUrl}og.png"`);
          tags.push(
            { tag: 'link', attrs: { rel: 'canonical', href: siteUrl }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:url', content: siteUrl }, injectTo: 'head' },
          );
        }
        if (isPreview) {
          tags.push({
            tag: 'meta',
            attrs: { name: 'robots', content: 'noindex, nofollow' },
            injectTo: 'head',
          });
        }
        return { html, tags };
      },
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'robots.txt',
          source: `User-agent: *\n${isPreview ? 'Disallow: /' : 'Allow: /'}\n${siteUrl && !isPreview ? `Sitemap: ${siteUrl}sitemap.xml\n` : ''}`,
        });
        if (siteUrl && !isPreview) {
          this.emitFile({
            type: 'asset',
            fileName: 'sitemap.xml',
            source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${siteUrl.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</loc></url></urlset>\n`,
          });
        }
      },
    },
  ],
});
