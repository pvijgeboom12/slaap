export type Lang = 'nl' | 'en';

/** Paden per pagina en taal. Eén plek om URL's te wijzigen. */
export const routes = {
  home: { nl: '/', en: '/en/' },
  programma: { nl: '/programma/', en: '/en/programme/' },
  registratie: { nl: '/registratie/', en: '/en/registration/' },
  abstracts: { nl: '/abstracts/', en: '/en/abstracts/' },
  praktisch: { nl: '/praktisch/', en: '/en/practical-information/' },
  sponsors: { nl: '/sponsors/', en: '/en/sponsors/' },
  contact: { nl: '/contact/', en: '/en/contact/' },
  locatie: { nl: '/locatie/', en: '/en/venue/' },
  symposium: { nl: '/symposium-indienen/', en: '/en/submit-a-symposium/' },
  privacy: { nl: '/privacyverklaring/', en: '/en/privacy-statement/' },
  over: { nl: '/over-slaap2027/', en: '/en/about-slaap2027/' },
  sponsoring: { nl: '/sponsoring/', en: '/en/sponsorship/' },
} as const;

export type RouteKey = keyof typeof routes;

/** Volgorde en labels van het hoofdmenu. */
export const nav: { key: RouteKey; nl: string; en: string }[] = [
  { key: 'programma', nl: 'Programma', en: 'Programme' },
  { key: 'registratie', nl: 'Registratie', en: 'Registration' },
  { key: 'abstracts', nl: 'Abstracts & posters', en: 'Abstracts & posters' },
  { key: 'praktisch', nl: 'Praktisch', en: 'Practical info' },
  { key: 'sponsors', nl: 'Sponsors', en: 'Sponsors' },
  { key: 'contact', nl: 'Contact', en: 'Contact' },
];

/** Hoofdmenu in fase 1 (save the date). Zie site.fase. */
export const navFase1: { key: RouteKey; hash?: string; nl: string; en: string }[] = [
  { key: 'home', nl: 'Home', en: 'Home' },
  { key: 'over', nl: 'Over SLAAP2027', en: 'About SLAAP2027' },
  { key: 'symposium', nl: 'Call for Symposia', en: 'Call for Symposia' },
  { key: 'locatie', nl: 'Locatie', en: 'Venue' },
  { key: 'sponsoring', nl: 'Sponsoring', en: 'Sponsorship' },
  { key: 'contact', nl: 'Contact', en: 'Contact' },
];

/** Pad naar een pagina, eventueel met anker: path('nl', 'praktisch', 'hotel'). */
export function path(lang: Lang, key: RouteKey, hash?: string) {
  return routes[key][lang] + (hash ? `#${hash}` : '');
}
