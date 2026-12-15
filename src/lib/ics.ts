// Agendabestand (.ics) voor SLAAP2027: hele dagen, uit Instellingen congres. Gebruikt door /slaap2027.ics en /en/slaap2027.ics.
import { settings, toDate } from './content';

const ymd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

export function ics(lang: 'nl' | 'en'): Response {
  const c = settings().congres ?? {};
  const start = toDate(c.startdatum)!;
  const eind = toDate(c.einddatum) ?? start;
  const na = new Date(eind.getTime() + 86400000); // DTEND is exclusief bij hele dagen
  const sub = lang === 'nl' ? c.ondertitel?.nl : c.ondertitel?.en;
  const plek = [c.locatie_volledig || c.locatie, c.adres, [c.postcode, c.plaats].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const url = `https://slaapcongres.nl${lang === 'en' ? '/en/' : '/'}`;
  const desc = lang === 'nl' ? `Programma en tijden volgen. Meer informatie: ${url}` : `Programme and times to follow. More information: ${url}`;
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SLAAP2027//slaapcongres.nl//NL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:slaap2027-${ymd(start)}@slaapcongres.nl`,
    `DTSTAMP:${ymd(new Date())}T000000Z`,
    `DTSTART;VALUE=DATE:${ymd(start)}`,
    `DTEND;VALUE=DATE:${ymd(na)}`,
    `SUMMARY:${esc(`${c.naam ?? 'SLAAP2027'} – ${sub ?? ''}`)}`,
    `LOCATION:${esc(plek)}`,
    `DESCRIPTION:${esc(desc)}`,
    `URL:${url}`,
    'TRANSP:TRANSPARENT',
    'END:VEVENT', 'END:VCALENDAR', '',
  ];
  return new Response(lines.join('\r\n'), { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
}
