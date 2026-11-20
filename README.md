# Techinika

Rwanda's premier technology news and insights platform covering startups, innovation, and digital transformation across Africa.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + CSS Variables
- **UI Components**: Radix UI + shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **AI Integration**: Google Gemini
- **Email**: Comms worker (Amazon SES) — all transactional email sent from `no-reply@techinika.com`
- **Newsletter**: Listmonk (self-hosted at `newsletter.techinika.com`) — subscription forms and mailing lists
- **PWA**: @ducanh2912/next-pwa
- **Image Storage**: Uploads worker (Cloudflare R2)
- **Deployment**: Cloudflare Workers via the OpenNext Cloudflare adapter (@opennextjs/cloudflare)

## Prerequisites

- Node.js 20+
- npm or yarn
- Supabase account
- Uploads worker (Cloudflare R2) for image uploads
- Gemini API key (via the AI worker)
- Cloudflare account (to deploy with OpenNext / the Workers runtime)
- R2 bucket `techinika-blog-opennext-cache` (OpenNext incremental cache; create once with `npx wrangler r2 bucket create techinika-blog-opennext-cache`)

## Environment Setup

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_PROJECT_URL` | Supabase project URL |
| `NEXT_PUBLIC_API_KEY` | Supabase publishable key (`sb_publishable_...`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret / service role key (server-side only) |
| `NEXT_PUBLIC_BASE_URL` | Canonical site URL (https://techinika.com) |
| `NEXT_PUBLIC_MAIN_APP_URL` | Main Techinika app URL (used by the `/status` health page) |
| `NEXT_PUBLIC_PAYMENT_URL` | Payment portal base URL (https://pay.techinika.com) — used for "Pay Now" links in paid-event registration emails |
| `NEXT_PUBLIC_AI_WORKER_URL` | AI worker URL for article summaries & AI assistant (https://ai.api.techinika.com) |
| `NEXT_PUBLIC_COMMS_WORKER_URL` | Comms worker URL for all transactional email (https://comms.api.techinika.com) |
| `NEXT_PUBLIC_UPLOADS_WORKER_URL` | Uploads worker URL for image uploads (https://uploads.api.techinika.com) |
| `WORKER_API_KEY` | Shared secret sent as `X-API-Key` to worker endpoints |
| `EMAIL_TO` | Fallback recipient for opportunity application emails |
| `LISTMONK_BASE_URL` | Listmonk instance base URL (`https://newsletter.techinika.com`) — used server-side for subscription |
| `LISTMONK_BLOG_LIST_UUID` | Listmonk UUID of the "Blog Subscribers" list — all newsletter signups are added to this list |
| `NEXT_PUBLIC_LISTMONK_URL` | Public Listmonk URL (`https://newsletter.techinika.com`) — used for the unsubscribe/subscription management page |

Optional:
| `ANALYZE` | Set `"true"` to run the Next.js bundle analyzer (`npm run build:analyze`) |

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (engage)/          # About, Contact pages
│   ├── (for_seo)/         # SEO-optimized pages (authors, categories, etc.)
│   ├── (legal)/          # Privacy, Terms, Subscribe pages
│   ├── (main_features)/   # Core content (articles, events, opportunities)
│   ├── api/              # API routes
│   └── layout.tsx        # Root layout
├── components/
│   ├── pages/            # Page-level components
│   ├── parts/            # Reusable feature components
│   └── ui/               # Base UI components (shadcn/ui)
├── hooks/                # Custom React hooks
├── lib/                  # Utilities, AI, email
├── supabase/             # Supabase client & CRUD operations
│   └── crud/            # Database operations
│       ├── GET/         # Read operations
│       ├── INSERT/      # Create operations
│       └── UPDATE/      # Update operations
└── types/               # TypeScript type definitions
```

## Key Pages

| Path | Description |
|------|-------------|
| `/` | Homepage |
| `/articles/[slug]` | Article detail page |
| `/events` | Tech events listing |
| `/events/[slug]` | Event detail page |
| `/events/[slug]/register` | Event registration with tickets & form fields |
| `/opportunities` | Jobs, internships, scholarships |
| `/opportunities/[slug]` | Opportunity detail page |
| `/opportunities/[slug]/apply` | Opportunity application form (jobs, tenders, grants) |
| `/companies` | Company directory |
| `/categories/[category]` | Articles by category |
| `/categories/all` | All categories |
| `/author/[username]` | Author profiles |
| `/search` | Site search |
| `/status` | Platform health status |
| `/solutions-forum` | Community solutions forum listing |
| `/solutions-forum/[slug]` | Individual problem/solution detail page |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Platform health check |
| `/api/contribute` | POST | Submit article for review (authenticated session required; creates a draft for editorial review) |
| `/api/upload/article-image` | POST | Upload article images via the uploads worker (authenticated session required) |
| `/api/events/register` | POST | Server-side event registration: validates event/ticket availability, detects duplicates, creates invoices for paid tickets and sends confirmation email |
| `/api/events/check-payment` | POST | Check a registration's invoice status and confirm registration when paid |
| `/api/newsletter/daily-digest` | POST | Send daily newsletter |
| `/api/newsletter/subscribe` | POST | Subscribe an email (and optional name) to the Blog Subscribers mailing list via listmonk |
| `/api/auth/create-user` | POST | Create user account for event registration |
| `/api/ads/track-click` | POST | Track external link clicks on banner ads |
| `/api/opportunities/apply` | POST | Submit opportunity application (with file uploads and email notification) |
| `/api/forum` | GET | List forum topics (paginated, filterable by type) |
| `/api/forum` | POST | Create a new forum topic |
| `/api/forum/[id]` | GET | Get a single topic (by ID or slug) |
| `/api/forum/[id]/comments` | GET | List comments for a topic (paginated) |
| `/api/forum/[id]/comments` | POST | Add a comment to a topic |

## Database Schema

Key tables in Supabase:
- `articles` - Article content and metadata (with `thumbnail_id` FK to `assets`)
- `authors` - Author profiles (with `image_ref` referencing `assets`, `active` field for visibility)
- `categories` - Article categories
- `assets` - Media assets (images, videos, documents) with views tracking
- `events` - Tech events (with `external_link_clicks`, `views` tracking, organizer relation to `featured_startups`)
- `event_tickets` - Ticket tiers for events (with pricing and availability)
- `event_form_fields` - Custom registration form fields per event
- `event_schedule` - Session agenda with timings per event
- `event_speakers` - Speaker-to-event mapping (with organization links)
- `event_companies` - Partner/company-to-event mapping (with relationship type)
- `event_meta_details` - Additional metadata (location details, requirements)
- `user_events` - User registration records with status tracking
- `event_invoices` - Payment invoices for paid event registrations
- `opportunities` - Jobs, scholarships, grants (with `external_link_clicks`, `views` tracking, hints for applicants)
- `applications` - Submitted opportunity applications (personal info, portfolio links, cover letter)
- `featured_startups` - Company/startup profiles (images via `image_ref` referencing `assets`)
- `article_companies` - Article-to-company mapping (powers "related articles" on company pages; only published articles are shown)
- `subscribers` - Newsletter subscribers (legacy Supabase table; new signups are managed in Listmonk)
- `top_banners` - Top announcement banners with scheduling
- `forum_topics` - Community problems/solutions (with auto-generated slug, type constraint `'problem'` | `'solution'`)
- `forum_topic_comments` - Comments on forum topics (cascading delete on topic removal)

## Features

- **AI-Powered**: Gemini integration for article summarization
- **PWA Support**: Works offline with service worker
- **SEO Optimized**: Sitemaps, structured data (JSON-LD), meta tags per page
- **Opportunities Platform**: Job, tender, grant, internship listings with type-based filtering, search, expired/active split, and company logos via assets
- **Application System**: Multi-type application forms (jobs: resume + cover letter; tenders: proposal upload), portfolio max 5 links, email notifications with file attachments, portfolio links, server-side email format validation
- **Opportunity Details**: Requirements, benefits sections; featured badge and company logo on cards; duplicate view counting prevention via sessionStorage
- **Opportunity Hints**: Per-opportunity insider tips (ideal profile description, winning tips list) shown in application sidebar
- **Event Registration System**: Full registration flow with ticket selection, custom form fields, invoice generation, and centralized email notifications (shared transporter and HTML templates) with duplicate detection and auto-resend
- **Event Schema**: JSON-LD structured data for events (Event, JobPosting schemas)
- **Responsive Navbar**: Adaptive layout with mobile hamburger menu, category grid, Google Translate integration
- **Link Tracking**: View counts and external link click tracking for events and opportunities
- **Solutions Forum**: Community-driven problem/solution board with slug-based URLs, N+1-optimized comment counts, type filtering (problems vs solutions), pagination, and auto-generated slugs from titles
- **Dismissable Top Banner**: Fixed announcement banner scheduling with slide rotation and one-day dismissal
- **Asset Management**: Centralized media storage with views tracking
- **Cookie Consent**: Customizable cookie preferences banner
- **Author Management**: Authors can be deactivated (show as "Techinika Team"), images stored in assets table
- **Subscription**: Email subscription modal with first-scroll trigger; newsletter signups (email + optional name) are submitted to Listmonk and always added to the "Blog Subscribers" list, with unsubscribe routed through Listmonk's subscription management
- **Security**: HTML sanitization via a whitelist sanitizer in `lib/sanitize.ts` on all `dangerouslySetInnerHTML` renderings (articles, events, opportunities, AI content, FAQs, DidYouKnow); XSS-safe email templates (all user fields escaped); server-side file upload validation (MIME type, size, filename) via the uploads worker; API route authentication via Supabase session for admin endpoints; server-side event registration flow (no direct client-side DB writes)

## SEO Best Practices

The site implements:
- Dynamic metadata generation for all pages
- OpenGraph and Twitter Card tags with images
- JSON-LD structured data (Organization, WebSite, Article, Event, JobPosting)
- Canonical URLs
- Semantic HTML with proper heading hierarchy
- Image alt tags
- Sitemap.xml and robots.txt
- `force-dynamic` for real-time content (no stale cache)

## Database Migrations

Migrations are SQL files in `src/supabase/migrations/`:

| File | Description |
|------|-------------|
| `db_setup_migration.sql` | Core tables: authors, categories, articles, trending technologies, featured startups, quick bytes, featured videos |
| `forum_solutions_migration.sql` | Forum topics table with auto-slug trigger, comments table, RLS policies, indexes (idempotent, safe to re-run) |
| `banner_ads_migration.sql` | Banner ads with scheduling, RLS, helper functions |
| `top_banner_migration.sql` | Top announcement banners with scheduling |
| `subscribers_seo_policies_migration.sql` | Newsletter subscribers + SEO policies |
| `author_active_migration.sql` | Author active status |
| `author_image_ref_migration.sql` | Author image reference to assets |

Run against your Supabase SQL editor in order.

## Performance Optimizations

Implemented optimizations:
- **Server Components**: Data fetching in server components where possible, client components only when interactivity required
- **Image Optimization**: Next.js Image component with Cloudinary + centralized asset management
- **Consolidated Sitemap**: Single sitemap with all dynamic entries including lastmod timestamps
- **Structured Data**: JSON-LD schemas for rich search results

## Cloudflare Deployment (OpenNext Worker)

The blog runs entirely on **Cloudflare Workers** through the OpenNext Cloudflare adapter
(`@opennextjs/cloudflare`). OpenNext outputs a Workers bundle (`.open-next/worker.js`), static
files (`.open-next/assets`), and the server bundle (`.open-next/server-functions`).

### Worker configuration

`wrangler.jsonc` is a Workers config:

- `main: ".open-next/worker.js"` with `compatibility_flags`: `nodejs_compat`, `global_fetch_strictly_public`
- `assets` → `.open-next/assets` bound as `ASSETS` (serves the public folder and `/_next/static`)
- `services` → `WORKER_SELF_REFERENCE` self-binding (used by OpenNext cache/revalidation)
- `r2_buckets` → `NEXT_INC_CACHE_R2_BUCKET` on `techinika-blog-opennext-cache` (persistent ISR cache)
- `vars` → plain, non-secret configuration (all `NEXT_PUBLIC_*` URLs, `EMAIL_TO`, Listmonk settings)
- `observability` → logs + traces enabled

### Secrets

Set once, never committed to the repo:

```bash
npx wrangler secret put NEXT_PUBLIC_API_KEY --name techinika-blog
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY --name techinika-blog
npx wrangler secret put WORKER_API_KEY --name techinika-blog
```

Cloudflare only allows editing secrets when the latest Worker version is deployed, so run
`npm run deploy` first and re-run the `wrangler secret put` commands immediately after.

### Build-time variables

`NEXT_PUBLIC_*` values are baked into the browser bundle by `next build` from this repo's
gitignored `.env` — the browser cannot read Cloudflare bindings at runtime. After changing `.env`
you MUST rebuild before deploying. `npm run deploy` (build + deploy) handles this; a bare
`opennextjs-cloudflare deploy` reuses the previous build and ships stale inlined values.

### Domain & routing

Attach the custom domain in the Cloudflare dashboard (Worker → Settings → Domains & Routes).
This is a dashboard step and is not managed in `wrangler.jsonc`.

## Scripts

```bash
npm run dev           # Start development server
npm run build         # Next.js build (production build for `next start`)
npm run build:docker  # Next.js standalone build (DOCKER_DEPLOY=true)
npm run build:analyze # Build with the bundle analyzer (ANALYZE=true)
npm run preview       # OpenNext build + local preview via wrangler dev
npm run deploy        # OpenNext build + deploy to Cloudflare Workers
npm run upload        # OpenNext build + upload a version (no deploy)
npm run lint          # Run ESLint
npm run cf-typegen    # Generate Cloudflare env types (cloudflare-env.d.ts)
```

## Self-host with Docker

Alternative to the Cloudflare Worker: a standalone Next.js server image that runs anywhere
(own VPS, Docker/Caddy/Nginx). The Cloudflare pipeline is untouched — standalone output is only
emitted when `DOCKER_DEPLOY=true` (set for `npm run build:docker` and inside the Dockerfile).

Env vars all come from the repo's `.env` — no build args needed:
- `next build` auto-loads `.env` and inlines the `NEXT_PUBLIC_*` values into the client bundle.
- The same `.env` is passed to the container at runtime (`env_file` / `--env-file`) for server
  secrets (`SUPABASE_SERVICE_ROLE_KEY`, `WORKER_API_KEY`, `EMAIL_TO`, `LISTMONK_*`).
- `.env` is copied into the build stage only; the shipped runner image contains no secrets.

```bash
docker compose up -d --build
```

Or without compose:

```bash
docker build -t techinika-blog .
docker run -d --name techinika-blog -p 3000:3000 --env-file .env \
  -v blog_isr_cache:/app/.next/cache techinika-blog
```

Terminate TLS at a reverse proxy (Caddy/Nginx) in front of port 3000. Mount
`/app/.next/cache` to keep the ISR revalidation cache across restarts.

## Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes
3. Push to the branch
4. Open a Pull Request

## License

Private - All rights reserved
