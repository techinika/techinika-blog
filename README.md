# Techinika

Rwanda's premier technology news and insights platform covering startups, innovation, and digital transformation across Africa.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + CSS Variables
- **UI Components**: Radix UI + shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **AI Integration**: Google Gemini
- **Email**: Nodemailer
- **PWA**: @ducanh2912/next-pwa
- **Image Storage**: Cloudinary

## Prerequisites

- Node.js 20+
- npm or yarn
- Supabase account
- Cloudinary account
- Gemini API key

## Environment Setup

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_PROJECT_URL` | Supabase project URL |
| `NEXT_PUBLIC_API_KEY` | Supabase anon key |
| `NEXT_PUBLIC_SERVICE_ROLE_KEY` | Supabase service role key |
| `NEXT_PUBLIC_BASE_URL` | Public URL (e.g., http://localhost:3000) |
| `GEMINI_API_KEY` | Google Gemini API key |
| `EMAIL_USERNAME` | Gmail address for sending emails |
| `EMAIL_PASSWORD` | Gmail app password |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `CLOUDINARY_UPLOAD_PRESET` | Cloudinary unsigned upload preset |
| `GOOGLE_ANALYTICS_ID` | Google Analytics measurement ID |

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
| `/opportunities` | Jobs, internships, scholarships |
| `/companies` | Company directory |
| `/categories/[category]` | Articles by category |
| `/author/[username]` | Author profiles |
| `/search` | Site search |
| `/status` | Platform health status |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Platform health check |
| `/api/contribute` | POST | Submit article for review |
| `/api/upload/article-image` | POST | Upload article images to Cloudinary |
| `/api/newsletter/daily-digest` | POST | Send daily newsletter |

## Database Schema

Key tables in Supabase:
- `articles` - Article content and metadata
- `authors` - Author profiles (with `image_ref` referencing `assets`, `active` field to control visibility)
- `categories` - Article categories
- `assets` - Media assets (images, videos, documents) with views tracking
- `events` - Tech events
- `opportunities` - Jobs, scholarships, grants
- `companies` - Company profiles
- `subscribers` - Newsletter subscribers
- `banner_ads` - Advertisement banners (with `image_ref` referencing `assets`)

## Features

- **AI-Powered**: Gemini integration for article summarization
- **PWA Support**: Works offline with service worker
- **SEO Optimized**: Sitemaps, structured data, meta tags
- **Real-time Updates**: Dynamic data fetching (no cache) for views and latest articles
- **Asset Management**: Centralized media storage with views tracking
- **Banner Ads**: Sidebar and inline advertisements with asset references
- **Author Management**: Authors can be deactivated (show as "Techinika Team"), images stored in assets table via `image_ref`
- **Simplified Subscriptions**: Clean, non-flashy email subscription component

## SEO Best Practices

The site implements:
- Dynamic metadata generation for all pages
- OpenGraph and Twitter Card tags
- JSON-LD structured data (Organization, WebSite, WebPage, Article)
- Canonical URLs
- Semantic HTML with proper heading hierarchy
- Image alt tags
- Sitemap.xml and robots.txt

## Performance Optimizations

Implemented optimizations:
- **Server Components**: Data fetching in server components where possible, client components only when interactivity required
- **Image Optimization**: Next.js Image component with Cloudinary + centralized asset management
- **Consolidated Sitemap**: Single sitemap with all dynamic entries including lastmod timestamps
- **Structured Data**: JSON-LD schemas for Organization, WebSite, Article, BreadcrumbList

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes
3. Push to the branch
4. Open a Pull Request

## License

Private - All rights reserved
