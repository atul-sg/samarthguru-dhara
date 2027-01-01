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
| `/sadhna-path/` | The seeker's path to Param Pad: the levels on a mountain, grouped into stages, with each program's description |
| `/global-spiritual-revolution-mission/` | Global Spiritual Revolution Mission (GSRM), the joint initiative with IIYM; its form is sent as an enquiry e-mail |
| `/siddharth-dhyan-yoga/`, `/siddharth-yogapeeth/`, `/program-families/` | Program pages |
| `/health-healing/`, `/lifestyle-wisdom/`, `/relationship-and-parenting/`, `/learning-training/` | The four program families |
| `/upcoming-program/`, `/upcoming-program/[slug]/` | All scheduled programmes and each programme's detail page |
| `/offline-programs/`, `/online-meditation-programs/` | Residential and online programmes |
| `/calendar/`, `/centres/`, `/wisdom/`, `/gallery/` | Calendar, Dhyan Kendra finder, articles, photos and videos |
| `/ashrams/`, `/contact/` | The three Dhams, and the enquiry form |
| `/books-catalog/`, `/books-catalog/[slug]/` | Books with an order form |
| `/frequently-asked-questions/`, `/privacy-policy/`, `/terms-conditions/` | FAQ and legal pages |

Each page has the old site's title and meta description, a canonical URL, Open Graph tags, and is listed in `/sitemap.xml`; `/robots.txt` points to it. The domain used in these comes from `NEXT_PUBLIC_SITE_URL` (default `https://samarthgurudhara.org`).

### Insight: spiritual gurus and festival significance (imported)

Two WordPress sections are copied into this project and served at their old URLs, as **Insight** under Wisdom:

- spiritual gurus: `/spiritual-gurus/`, `/spiritual-gurus/<slug>/` and `/country-spiritual/<tag>/`
- festival significance: `/festival-significance/`, `/festival-significance/<slug>/` and `/country/<tag>/`

Both listings look like the old WordPress pages (banner, original intro, search, cards newest first, Recent Articles). WordPress's paginated listings (`/…/page/2/`) redirect to the single listing here. To import them, or refresh them before WordPress changes:

```bash
npm run import:wp          # reads https://samarthgurudhara.org/wp-json, needs internet
git add src/content/wp public/wp-content && git commit -m "Refresh Insight articles"
```

That writes `src/content/wp/gurus.json`, `guru-terms.json`, `festivals.json` and `festival-terms.json`, and downloads their images to `public/wp-content/uploads/…`, keeping WordPress's image paths. Each article keeps its Rank Math title and description (titles too long for Google are shortened in `src/lib/guru-seo.ts`), and gets a canonical URL, Article and breadcrumb structured data and a sitemap entry.

### Articles stay on WordPress

The blog posts (`/<slug>/`), `/blog/` and `/category/…` are not rebuilt here. They stay on WordPress at their current URLs, and this site links to them (Wisdom page, home page articles, the Wisdom menu). Set `NEXT_PUBLIC_WORDPRESS_URL` to wherever WordPress runs; it defaults to `NEXT_PUBLIC_SITE_URL`.

Since the site moves to samarthgurudhara.org itself, WordPress keeps running at its present hosting **under the same name**: the web server in front of this container (see [`deploy/main-site.caddy`](deploy/main-site.caddy)) passes WordPress's own paths (`/wp-admin/`, `/wp-login.php`, `/wp-json/`, `/wp-content/`, `/wp-includes/`, `/feed/` and editors' previews) to it and everything else to this app. Authors log in and write as before, and the blog pages here read the posts from `/wp-json/`.

`LEGACY_ORIGIN` and `NEXT_PUBLIC_WORDPRESS_URL` (WordPress on another address) are not needed for this; leave them empty.

### Old pages with no page of their own

`src/lib/legacy-urls.ts` lists them and `next.config.ts` turns them into permanent (308) redirects. Old pages with a close match go there (for example `/about-samarthguru-dhara/` → `/about-us/`, `/faq/` → `/frequently-asked-questions/`). Old payment and thank-you URLs go to `/wisdom/`, `/contact/` or `/`.

Old hash links such as `/#about-us` or `/#programs/<slug>` are redirected to the new paths.

## The test site and the main site

Two containers run side by side on the server (13.206.121.35):

| | Test site | Main site |
|---|---|---|
| Address | ab.samarthgurudhara.org | samarthgurudhara.org |
| Container, port | `samarthguru-dhara`, 3010 | `samarthguru-main`, 3011 |
| Folder on the server | `/home/ubuntu/samarthguru-dhara` | `/home/ubuntu/samarthguru-main` |
| Google | kept out (`deploy/ab-site.caddy`) | listed |
| WhatsApp bot, chat of the members' app | off; passed on to the main site | answers |

A change goes to ab first. When it is approved, `./promote.sh` in the main site's folder puts **the same image** live there, and `./promote.sh --back` returns to the version before. So the image is built without `NOINDEX`, and with `NEXT_PUBLIC_GA_ID` / `NEXT_PUBLIC_GTM_ID` (they count visitors only on the main address). Each site has its own `.env` and its own saved settings (thank-you pages, WhatsApp conversations).

Forms and Spiritual Guide bookings made on ab are real: they send the same e-mails and reach the same CRM.

The server's settings are in `deploy/`: `main-site.caddy` (the main site, with WordPress behind it), `main-tls.caddy`, `ab-site.caddy`, `docker-compose.main.yml`, `promote.sh`, `mirror-uploads.*` (our own copy of WordPress's pictures) and, for the day of the move, `after-dns.sh`. For a preview anywhere else, build with `NOINDEX=1`.

## Thank-you pages and their settings

`/thank-you-siddharth-dhyan-yoga/`, `/thanks-pg-1/`, `/thanks-pg-2/` and `/thanks-pg-3/` show a thank-you message and a "Join WhatsApp Group" button. Both are set at `/admin/thank-you-pages/`, behind the password in the runtime env `ADMIN_PASSWORD` (the settings page is off when it is empty). Settings are saved to `DATA_DIR/thank-you-pages.json` (`/app/data` in Docker, the `site-data` volume), so they survive redeploys. All four pages are `noindex`.

## Ask Samarthguru (the chat bubble)

The bubble on every page answers from Samarthguru's video discourses, linking each answer to the moment in the video, and from the site summary (`/llms.txt`). It answers in the visitor's language, or in the one they pick (Hindi, English, Tamil, Telugu, Japanese). It is hidden until `ANTHROPIC_API_KEY` is set; `ASSISTANT_MODEL` and `ASSISTANT_DAILY_LIMIT` are optional (see `.env.example`).

It also has the services of the WhatsApp bot in a menu (`src/lib/site-chat.ts`): program lists with the calendar's booking page, rooms, ashrams, centres and Spiritual Guides. Questions on spirituality come first. A visitor is not identified, so "My profile" leads to the members' app. The members' app uses the same API without these services.

The videos' subtitles are searched in `content/videos/`, a compressed index that ships with the app, rebuilt from the video database (needs Node 22 or later):

```bash
node scripts/build-video-index.mjs samarthguru-videos.sqlite
```

New videos need no deploy: the same files at the root of the `video-index` branch are a newer index, which the running site looks for every six hours, when someone asks (`src/lib/video-index.ts`). It checks each file against `manifest.json`, keeps them in `DATA_DIR/videos/`, and goes on with the index it has if anything is wrong. `VIDEO_INDEX_URL` is where to look (`off` to stop). Pushing to that branch therefore changes the live chat.

Like the video discourses page, it leaves out Shorts and talks by the Acharyas.

### On WhatsApp

People who write to the WhatsApp business number get the same answers there, with links to the videos (`src/lib/whatsapp-bot.ts`): each opens `/watch/<id>/`, which plays our own copy from the right second, as the chat does. Program dates, rooms, centres and Spiritual Guides are looked up live (`src/lib/booking-tools.ts`). Ozonetel must post incoming messages to `/api/whatsapp/?t=<WHATSAPP_CALLBACK_TOKEN>` (keep the slash before the `?`: without it the site answers with a redirect). It is off until `WHATSAPP_BOT=on`; `WHATSAPP_BOT_NUMBERS` limits it to a few numbers while it is tried out. A member (found in the CRM by the number they write from, so `CRM_API_AUTH_ID` and `CRM_API_TOKEN` are needed) is welcomed with their photo, their place on the sadhna path and their next programs, as in the members' app (`src/lib/whatsapp-member.ts`): with their first message, again after 30 days, and when they write "my profile". It is in the language they have chosen, or else the one they write in (`src/i18n/whatsapp-welcome.json`; all but Hindi and English were translated by machine). That needs `WHATSAPP_PROFILE=on`, or a list of numbers to try it with. Messages and answers are kept for 30 days in `DATA_DIR/whatsapp.sqlite`, so a conversation goes on and a message delivered twice is answered once.

## Where the data comes from

- **Schedules and programme descriptions** are read live, server-side, from the public calendar API at `https://cal.samarthgurudhara.org/api/v1/…`, and the **Dhyan Kendras** from the CRM at `https://crm.samarthgurudhara.org/api/v1/dhyan-kendras` (`KENDRA_API_BASE`), in `src/lib/cal.ts`. Both are cached for 15 minutes (`CAL_REVALIDATE_SECONDS`). If the API cannot be reached, pages still render with a friendly message.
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

The site is dark from 7 pm to 6 am by the visitor's clock (`src/lib/theme.ts`; the sun/moon button overrides it until the next change). The night colours are variables at the top of `globals.css`, so `bg-white`, `text-ink` and so on turn dark by themselves; use `bg-light` or `data-theme="light"` for what must stay light.
