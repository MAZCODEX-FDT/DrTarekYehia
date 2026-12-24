# Prof. Dr. Tarek Yehia — Website & CMS

Bilingual (English / Arabic, RTL) website for Prof. Dr. Tarek Yehia's ENT, Head & Neck, Skull Base and Facial Plastic Surgery clinic in Dokki, Giza, with a full content-management dashboard.

- **Stack:** Laravel 12 · Inertia · React 19 · TypeScript · Tailwind CSS 4
- **Motion:** GSAP (ScrollTrigger, SplitText) · Lenis smooth scroll · React Bits components (Aurora, LogoLoop, Magnet, SpotlightCard, TiltedCard, BlurText, ShinyText)
- **Brand palette:** light grey `#EBEFF2` · grey `#DAE1E7` · teal `#6DCCC3` · gradient `#6DCCC3 → #00AEEF` · blue `#2064B6` · navy `#093365`, with the teardrop / speech-bubble motif

## What's inside

| Area | Where |
| --- | --- |
| Public site (React) | `resources/js/site` — sections in `sections/`, views in `views/`, router in `SiteApp.tsx` |
| CMS screens | `resources/js/pages/admin`, field editors in `resources/js/admin` |
| Section / collection / settings schemas | `resources/js/admin/schemas.ts` |
| Controllers | `app/Http/Controllers/Site`, `app/Http/Controllers/Admin` |
| Seed content (EN + AR) | `database/data/*.json` |
| Static preview entry | `resources/js/preview`, `vite.preview.config.ts` |

### The CMS (`/admin`)

- **Pages** — page builder: add, reorder, duplicate, hide and edit sections (Hero, Statement, Anatomy explorer, Specialties stack, Technology, Credentials timeline, Journey, Press, Gallery, Certificates, Testimonials, FAQ, Image + text, Text block, CTA). Create new pages with their own URL and SEO fields.
- **Menus** — header navigation (with dropdowns) and footer columns, bilingual labels.
- **Header & Footer / Site settings** — button, phone, announcement bar, footer texts, clinic name, phone, WhatsApp, address, map, hours, social links.
- **Content** — Conditions & treatments, News, Articles, Research papers (listed on the Articles page), Blog, FAQs, Testimonials.
- **Media library** — upload once, pick anywhere.
- **Inbox** — appointment requests from the contact form, with call / WhatsApp shortcuts.

Every text field is edited in English and Arabic side by side. Wrap a word in `*asterisks*` in a title to give it the gradient accent.

### Online booking (MazMed)

The Contact page books straight into the clinic's MazMed calendar once a key is saved under **Admin > Online booking**.
The key is stored encrypted in the `integrations` table (never in `settings`, which is public) and all calls are made by the server.
Without a key, a doctor or free times, visitors see the appointment request form instead. Every booking is also copied to the Inbox.

## Run locally

```bash
composer install
npm install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed        # loads database/data/*.json and the admin user
php artisan storage:link
composer run dev                  # or: php artisan serve + npm run dev
```

Site: http://localhost:8000/en (Arabic at `/ar`). CMS: http://localhost:8000/admin

Default admin: `admin@drtarekyehia.com` / `ChangeMe!2026` — local only. In production the seeder refuses to run without `ADMIN_PASSWORD` in `.env`; change the password from Settings › Password after first login.

## Deploying

The live site runs on Bluehost shared hosting (PHP 8.4, SQLite) from `~/drtarekyehia`, with the domain's document root on `public/`. That server has no Node, so the compiled assets in `public/build` are committed: run `npm run build` and commit the result whenever anything in `resources/` changes.

First install:

```bash
composer install --no-dev --optimize-autoloader
cp .env.example .env && php artisan key:generate   # then set APP_ENV, APP_DEBUG, APP_URL, ADMIN_PASSWORD
touch database/database.sqlite
php artisan migrate --seed --force                  # seed once only: it overwrites page edits made in the CMS
php artisan storage:link
php artisan optimize
```

Updates: `bash deploy.sh` on the server (pulls, installs, migrates, refreshes caches, never seeds).

### GitHub Pages preview

`.github/workflows/pages.yml` builds a **static, read-only preview** of the public website from `database/data/*.json` on every push to `main` and publishes it to GitHub Pages (hash URLs such as `/#/ar/conditions`). The preview has no dashboard and its contact form points visitors to phone / WhatsApp. To build it locally: `npm run build:preview` (output in `dist-preview/`).

## Content notes

- Doctor credentials and publications come from the materials the clinic supplied (certificates, ENT Today, Physician's Weekly, Facial Plastic Times).
- Identifiable patient before/after and lesion photos were intentionally **not** published. Add them through the Media library only with written patient consent.
- Clinic hours are placeholders ("By appointment") until confirmed — edit under Site settings.

## Tests

```bash
php artisan test     # CMS + public routes
npm run types        # TypeScript
npm run lint
```
