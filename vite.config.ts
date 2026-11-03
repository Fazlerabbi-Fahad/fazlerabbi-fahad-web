import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { site, person, links, projects } from './src/content';

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Fills index.html meta tags + Person JSON-LD from content.ts, and emits sitemap.xml / robots.txt. */
function seoFromContent(): Plugin {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.name,
    jobTitle: person.title,
    email: `mailto:${links.email}`,
    url: site.url,
    image: `${site.url}${site.ogImage}`,
    address: { '@type': 'PostalAddress', addressLocality: person.city, addressCountry: 'BD' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'American International University-Bangladesh' },
    worksFor: { '@type': 'Organization', name: 'PriyoShop' },
    knowsAbout: ['ASP.NET Core', 'C#', 'Angular', 'React', 'SQL Server', 'Entity Framework Core'],
    sameAs: [links.github, links.linkedin],
  };

  const replacements: Record<string, string> = {
    '%SITE_TITLE%': escapeHtml(site.title),
    '%SITE_DESCRIPTION%': escapeHtml(site.description),
    '%SITE_URL%': site.url,
    '%OG_IMAGE%': site.ogImage,
    '%LOCALE%': site.locale,
    '%PERSON_NAME%': escapeHtml(person.name),
    '%PERSON_TITLE%': escapeHtml(person.title),
    '%EMAIL%': links.email,
    '%JSON_LD%': JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
  };

  const sitemap = () => {
    const urls = ['/', ...projects.map((p) => `/work/${p.slug}`)];
    const today = new Date().toISOString().slice(0, 10);
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site.url}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
  };
  const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`;

  return {
    name: 'stillwater-seo',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => Object.entries(replacements).reduce((out, [k, v]) => out.split(k).join(v), html),
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml');
          res.end(sitemap());
        } else if (req.url === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain');
          res.end(robots());
        } else next();
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots() });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seoFromContent()],
  server: { port: 3001, strictPort: true },
  preview: { port: 3001, strictPort: true },
  build: {
    target: 'es2020',
    // three.js only loads with the lazy WebGL chunks; it is large but off the critical path.
    chunkSizeWarningLimit: 900,
  },
});
