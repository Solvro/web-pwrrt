# PWR Racing Team – strona internetowa

Strona [racing-pwr.pl](https://racing-pwr.pl) razem z panelem do edycji treści.

- **Next.js 16** (App Router) – publiczna strona w dwóch językach (`/pl`, `/en`, [next-intl](https://next-intl.dev)).
- **Payload CMS 3** działa wewnątrz tej samej aplikacji: panel `/admin`, API `/api`.
- **MongoDB** – baza danych, **S3 / Google Cloud Storage** – zdjęcia i pliki.
- Formularze (kontakt, zgłoszenie błędu, partnerzy) trafiają do **Google Forms** po weryfikacji **reCAPTCHA v3**.

## Uruchomienie lokalnie

Potrzebne: Node.js 22, pnpm 10 (`corepack enable`), MongoDB 8.

```bash
cp .env.example .env    # uzupełnij PAYLOAD_SECRET i DATABASE_URI
pnpm install
pnpm dev                # http://localhost:3000, panel: http://localhost:3000/admin
```

Bez `S3_BUCKET` w `.env` pliki są zapisywane lokalnie w `./media`. Bez kluczy reCAPTCHA i Google Forms
formularze się nie wyślą, reszta strony działa.

### Dane z produkcji (opcjonalnie)

`pnpm seed:local` wczytuje do **lokalnej** bazy eksport z panelu (pliki JSON z REST API + zdjęcia),
domyślnie z folderu `../db-export`. `pnpm seed:local reset` kasuje lokalne treści i wczytuje je od nowa.
Skrypt odmówi pracy, jeśli `DATABASE_URI` nie wskazuje na `localhost`. Opis formatu eksportu jest na górze
[`scripts/seed-from-export.ts`](scripts/seed-from-export.ts).

## Skrypty

| Komenda                       | Co robi                                                               |
| ----------------------------- | --------------------------------------------------------------------- |
| `pnpm dev`                    | serwer deweloperski                                                   |
| `pnpm build`                  | build produkcyjny (nie wymaga bazy – strony renderują się na żądanie) |
| `pnpm start`                  | uruchomienie zbudowanej aplikacji                                     |
| `pnpm lint`                   | ESLint                                                                |
| `pnpm types:check`            | TypeScript                                                            |
| `pnpm format`                 | Prettier                                                              |
| `pnpm knip`                   | szukanie nieużywanego kodu i zależności                               |
| `pnpm payload generate:types` | po zmianie kolekcji: odświeża `src/payload-types.ts`                  |

## Struktura

```
src/
  app/(app)/[locale]/   publiczne strony (pl/en)
  app/(payload)/        panel admina i API Payload (generowane)
  collections/          kolekcje CMS (aktualności, bolidy, zespół, partnerzy, pliki…)
  globals/              pojedyncze ustawienia (stopka, kontakt, rekrutacja, pasek ogłoszeń…)
  functions/            odczyt danych dla stron (tylko serwer)
  actions/              server actions (formularze)
  lib/                  pomocnicze: SEO, reCAPTCHA, start Payload
messages/               teksty interfejsu pl/en
scripts/                skrypty narzędziowe (seed lokalnej bazy)
```

## Zasady przy zmianach w CMS

- Każda kolekcja, global i pole ma **polską etykietę**, grupę w menu (`src/collections/admin-groups.ts`)
  i krótki opis, co zmienia na stronie. Panel obsługują osoby nietechniczne.
- Po zmianie pól: `pnpm payload generate:types`.
- Zmiana `index`/`unique` pola wymaga dopisania kolekcji do listy w `src/lib/payload-startup.ts`
  (indeksy synchronizują się przy starcie).

## Zmienne środowiskowe

Pełna lista z opisami: [`.env.example`](.env.example).

## Commity

Conventional Commits (`feat:`, `fix:`, `chore:` …), sprawdzane przez commitlint. CI (GitHub Actions)
sprawdza formatowanie, lint i typy.
