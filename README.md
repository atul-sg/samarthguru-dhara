# Samarthguru Dhara — Next.js website

A rebuild of the Samarthguru Dhara site in **Next.js 15 (App Router), React 19, TypeScript and Tailwind CSS v4**, packaged to run in a Docker container.

## Run it in Docker

```bash
cp .env.example .env        # optional: change any setting
docker compose up --build -d
open http://localhost:3000
```

Or without compose:

```bash
docker build -t samarthguru-dhara .
docker run -p 3000:3000 samarthguru-dhara
```

## Run it locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Pages and URLs (kept from samarthgurudhara.org for SEO)

Every page uses the same path as the live WordPress site, with a trailing slash, so Google's indexed URLs keep working.

| Path | Page |
| --- | --- |
| `/` | Home |
| `/about-us/`, `/samarthguru-siddharth-aulia/` | About the organisation and the Master |
| `/samarthguru-sahaj-yoga/` | The 28-level ladder (Gyan / Bhakti tabs) |
| `/siddharth-dhyan-yoga/`, `/siddharth-yogapeeth/`, `/program-families/` | Program pages |
| `/health-healing/`, `/lifestyle-wisdom/`, `/relationship-and-parenting/`, `/learning-training/` | The four program families |
| `/upcoming-program/`, `/upcoming-program/[slug]/` | All scheduled programmes and each programme's detail page |
| `/offline-programs/`, `/online-meditation-programs/` | Residential and online programmes |
| `/calendar/`, `/centres/`, `/wisdom/`, `/gallery/` | Calendar, Dhyan Kendra finder, articles, photos and videos |
| `/ashrams/`, `/contact/` | The three Dhams, and the enquiry form |
| `/books-catalog/`, `/books-catalog/[slug]/` | Books with an order form |
| `/frequently-asked-questions/`, `/privacy-policy/`, `/terms-conditions/` | FAQ and legal pages |

Each page has the old site's title and meta description, a canonical URL, Open Graph tags, and is listed in `/sitemap.xml`; `/robots.txt` points to it. The domain used in these comes from `NEXT_PUBLIC_SITE_URL` (default `https://samarthgurudhara.org`).

### Articles from the old WordPress site

The blog posts, festival articles, spiritual-guru biographies, their category pages and every image they use are copied into this project, so they keep their URLs after WordPress is switched off:

```bash
npm run import:wp          # reads https://samarthgurudhara.org/wp-json, needs internet
git add src/content/wp public/wp-content && git commit -m "Import WordPress articles"
```

This writes `src/content/wp/*.json` and `public/wp-content/uploads/…` (same image paths as WordPress). Run it again any time before WordPress is retired to pick up new or edited articles. Pages:

| Path | Page |
| --- | --- |
| `/<post-slug>/` | Blog post, at the site root like on WordPress |
| `/blog/`, `/category/<slug>/` | All posts, and posts by category |
| `/festival-significance/`, `/festival-significance/<slug>/` | Festival articles |
| `/spiritual-gurus/`, `/spiritual-gurus/<slug>/` | Saint biographies |

Each article keeps its Rank Math title and meta description, and gets a canonical URL, Open Graph article tags, Article JSON-LD and a sitemap entry. WordPress's `/page/2/` listing URLs and `/feed/` redirect to the listing.

### Old URLs with no page of their own

`src/lib/legacy-urls.ts` lists them and `next.config.ts` turns them into permanent (308) redirects:

- Old pages with a close match go there (for example `/about-samarthguru-dhara/` → `/about-us/`, `/faq/` → `/frequently-asked-questions/`).
- Articles that haven't been imported go to `/wisdom/`; donation, volunteer, payment and thank-you pages go to `/contact/` or `/`.

If you'd rather keep WordPress running for some paths, run it on another host and set `LEGACY_ORIGIN` (for example `https://blog-origin.samarthgurudhara.org`). Any path this app doesn't serve is then proxied to that host at the same URL instead of redirected.

Old hash links such as `/#about-us` or `/#programs/<slug>` are redirected to the new paths.

## Where the data comes from

- **Schedules, programme descriptions and Dhyan Kendras** are read live, server-side, from the public calendar API at `https://cal.samarthgurudhara.org/api/v1/…` (`src/lib/cal.ts`) and cached for 15 minutes (`CAL_REVALIDATE_SECONDS`). If the API cannot be reached, pages still render with a friendly message.
- **Enquiries, book orders and newsletter sign-ups** post to this app's own API routes (`/api/enquiry`, `/api/order`, `/api/newsletter`), which validate the input and forward it to `FORMS_ENDPOINT`.
- **Static content** (the ladder, families, FAQ, stories, books, ashrams) lives in `src/lib/content.ts`.
- **Photos** are loaded from the original site's media host. To self-host them, copy them somewhere and set `NEXT_PUBLIC_MEDIA_BASE` before building.

## Project layout

```
src/
  app/            routes (one folder per page) and API routes
  components/     Header, Footer, ProgramCard, CalendarView, KendraFinder, forms…
  lib/            cal.ts (live data), content.ts (static content), format.ts, site.ts
```

Brand tokens (colours, fonts, radii, shadow) are defined once in `src/app/globals.css` under `@theme`.
