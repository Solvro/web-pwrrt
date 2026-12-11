/**
 * Partner towns are typed in Polish in the admin panel ("Monachium (Niemcy)"). On /en the countries and the
 * towns that have their own Polish name are shown in English ("Munich (Germany)"); other towns stay as typed.
 */
const ENGLISH_COUNTRIES: Record<string, string> = {
  Austria: "Austria",
  Belgia: "Belgium",
  Chiny: "China",
  Czechy: "Czechia",
  Dania: "Denmark",
  Finlandia: "Finland",
  Francja: "France",
  Hiszpania: "Spain",
  Holandia: "Netherlands",
  Irlandia: "Ireland",
  Izrael: "Israel",
  Japonia: "Japan",
  Kanada: "Canada",
  "Korea Południowa": "South Korea",
  Litwa: "Lithuania",
  Niemcy: "Germany",
  Norwegia: "Norway",
  Portugalia: "Portugal",
  Słowacja: "Slovakia",
  Szwajcaria: "Switzerland",
  Szwecja: "Sweden",
  Tajwan: "Taiwan",
  USA: "USA",
  Węgry: "Hungary",
  "Wielka Brytania": "United Kingdom",
  Włochy: "Italy",
};

const ENGLISH_TOWNS: Record<string, string> = {
  Bruksela: "Brussels",
  Kolonia: "Cologne",
  Kopenhaga: "Copenhagen",
  Londyn: "London",
  Mediolan: "Milan",
  Monachium: "Munich",
  Norymberga: "Nuremberg",
  Paryż: "Paris",
  Praga: "Prague",
  Rzym: "Rome",
  Sztokholm: "Stockholm",
  Turyn: "Turin",
  Warszawa: "Warsaw",
  Wiedeń: "Vienna",
};

/** "Monachium (Niemcy)" → ["Monachium", "Niemcy"]; a town in Poland has no country. */
export function splitPlace(place: string): [string, string | null] {
  const match = /^(.*) \((.+)\)$/.exec(place);
  return match === null ? [place, null] : [match[1], match[2]];
}

export function townForLocale(town: string, locale: string): string {
  return locale === "en" ? (ENGLISH_TOWNS[town] ?? town) : town;
}

export function countryForLocale(country: string, locale: string): string {
  return locale === "en" ? (ENGLISH_COUNTRIES[country] ?? country) : country;
}
