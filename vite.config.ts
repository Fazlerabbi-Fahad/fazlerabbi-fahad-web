import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { site, person, links } from './src/content';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Fills SEO tags and Person JSON-LD from content.ts, and preloads the main body font. */
function seo(): Plugin {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.name,
    jobTitle: person.jobTitle,
    url: site.url,
    email: `mailto:${links.email}`,
    image: new URL(site.ogImage, site.url).href,
    address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
    worksFor: { '@type': 'Organization', name: person.employer },
    alumniOf: { '@type': 'CollegeOrUniversity', name: person.school },
    sameAs: [links.github, links.linkedin],
  };
  const values: Record<string, string> = {
    '%TITLE%': escapeHtml(site.title),
    '%DESCRIPTION%': escapeHtml(site.description),
    '%URL%': site.url,
    '%OG_IMAGE%': new URL(site.ogImage, site.url).href,
    '%NAME%': escapeHtml(person.name),
    '%EMAIL%': links.email,
    '%JSON_LD%': JSON.stringify(jsonLd).replace(/</g, '\u003c'),
  };

  return {
    name: 'portfolio-seo',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        let out = Object.entries(values).reduce((acc, [k, v]) => acc.split(k).join(v), html);
        const font = ctx.bundle
          ? Object.keys(ctx.bundle).find((f) => /inter-latin-400-normal.*\.woff2$/.test(f))
          : undefined;
        if (font) {
          out = out.replace(
            '</title>',
            `</title>\n    <link rel="preload" href="/${font}" as="font" type="font/woff2" crossorigin />`,
          );
        }
        return out;
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), seo()],
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toLocaleDateString('en-CA')), // local YYYY-MM-DD
  },
  build: { target: 'es2020', assetsInlineLimit: 0 },
});
