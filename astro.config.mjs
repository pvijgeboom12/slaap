// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { appendFileSync } from 'node:fs';
import { site } from './src/lib/site.ts';
import { routes } from './src/i18n/routes.ts';

/** hreflang-paren voor de sitemap uit routes.ts (ook als NL- en EN-pad verschillen). */
const alternates = new Map();
for (const r of Object.values(routes)) {
  const links = [
    { lang: 'nl-NL', url: new URL(r.nl, site.url).href },
    { lang: 'en-GB', url: new URL(r.en, site.url).href },
    { lang: 'x-default', url: new URL(r.nl, site.url).href },
  ];
  alternates.set(new URL(r.nl, site.url).href, links);
  alternates.set(new URL(r.en, site.url).href, links);
}

/**
 * Eén schakelaar voor indexeren: `indexable` in src/lib/site.ts.
 * false → elke pagina krijgt <meta robots noindex> én de header X-Robots-Tag.
 * Previews op *.workers.dev krijgen altijd noindex, ook na livegang.
 */
const robotsHeaders = {
  name: 'robots-headers',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const file = new URL('_headers', dir);
      let rules = '\n# Previews nooit indexeren\nhttps://:sub.:account.workers.dev/*\n  X-Robots-Tag: noindex, nofollow\n';
      if (!site.indexable) rules += '\n# Site nog niet live: niets indexeren\n/*\n  X-Robots-Tag: noindex, nofollow\n';
      appendFileSync(file, rules);
    },
  },
};

export default defineConfig({
  site: site.url,
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'always' },
  i18n: {
    defaultLocale: 'nl',
    locales: ['nl', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize: (item) => {
        const links = alternates.get(item.url);
        return links ? { ...item, links } : item;
      },
    }),
    robotsHeaders,
  ],
});
