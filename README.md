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

## Pages

| Path | Page |
| --- | --- |
| `/` | Home: hero, what is Sahaj Yoga, the method, four steps, upcoming programmes, tracks, the Master, stories, centres, books, blog |
| `/about-us`, `/samarthguru` | About the organisation and Samarthguru Siddharth Aulia |
| `/sahaj-yoga` | The 28-level ladder (Gyan / Bhakti tabs) with live descriptions and next dates |
| `/siddharth-dhyan-yoga`, `/siddharth-yogapeeth`, `/program-families` | Program pages |
| `/programs`, `/programs/[slug]` | All scheduled programmes with month/mode/venue filters, and each programme's detail page |
| `/calendar` | Month grid of every programme, with a day panel |
| `/ashrams` | The three Dhams and the enquiry form (`/contact` redirects here) |
| `/centres` | Dhyan Kendra finder (country, state, city, search) |
| `/books`, `/books/[slug]` | Books with an order form |
| `/wisdom`, `/gallery`, `/faq` | Articles, photos and videos, questions |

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
