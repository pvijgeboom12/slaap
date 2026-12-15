// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { appendFileSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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

/**
 * E-mailadressen verbergen voor spambots (Pieter, 15 dec). Na de build worden in alle HTML-bestanden
 * adressen op @slaapcongres.nl vervangen: mailto-links wijzen naar de contactpagina met het adres gecodeerd
 * in data-m, en zichtbare tekst wordt "info [at] slaapcongres.nl". src/scripts/site.js zet het echte adres
 * en de mailto terug zodra de pagina laadt. Zonder JavaScript blijft de link naar het contactformulier werken.
 */
const enc = (a) => Buffer.from(a.split('').reverse().join('')).toString('base64');
const mailObfuscation = {
  name: 'mail-obfuscation',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const root = fileURLToPath(dir);
      const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
      for (const file of walk(root)) {
        let html = readFileSync(file, 'utf8');
        if (!html.includes('@slaapcongres.nl')) continue;
        const contact = file.slice(root.length).replace(/\\/g, '/').startsWith('en/') ? '/en/contact/' : '/contact/';
        html = html.replace(/href="mailto:([a-z0-9._-]+@slaapcongres\.nl)(\?[^"]*)?"/gi, (_, a, q = '') => `href="${contact}" data-m="${enc(a)}"${q ? ` data-q="${q.replace(/"/g, '&quot;')}"` : ''}`);
        html = html.replace(/(>[^<]*?)\b([a-z0-9._-]+)@slaapcongres\.nl/gi, (_, pre, u) => `${pre}<span data-m="${enc(u + '@slaapcongres.nl')}">${u} [at] slaapcongres.nl</span>`);
        // Herhaal voor meerdere adressen in hetzelfde tekstblok
        while (/>[^<]*?\b[a-z0-9._-]+@slaapcongres\.nl/i.test(html)) html = html.replace(/(>[^<]*?)\b([a-z0-9._-]+)@slaapcongres\.nl/i, (_, pre, u) => `${pre}<span data-m="${enc(u + '@slaapcongres.nl')}">${u} [at] slaapcongres.nl</span>`);
        writeFileSync(file, html);
      }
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
    mailObfuscation,
  ],
});
