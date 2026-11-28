# Manifold AI Learning — Video Resources

Live at **https://resources.nachiketh.in** — a searchable, SEO-ready library of every
free video, Short and live session on the Manifold AI Learning YouTube channel, plus
the slides, PDFs and code published for selected videos.

Static site built with Astro and deployed to GitHub Pages.

## How the library is built

| Source | What it provides |
| --- | --- |
| `src/data/catalog.json` | Every public upload: title, type (video / short / live), date, duration, description, playlists. Generated — do not edit by hand. |
| `videos.json` + `public/resources/<slug>/` | Curated videos with slides, PDFs, code and rich markdown descriptions (managed by `npm run ingest`). Curated data wins where both exist. |
| `src/config/topics.ts` | Topic taxonomy (keyword rules + intro copy) that powers `/topics/*` pages and filters. |

Pages: `/` (search + filters), `/videos/<slug>/`, `/topics/<slug>/`, `/series/<slug>/`, `/about/`.
SEO: canonical URLs, Open Graph/Twitter cards, VideoObject + BreadcrumbList + ItemList JSON-LD,
`/sitemap.xml` (with video extension), `/rss.xml`, `/robots.txt`, `/llms.txt`.

## Keeping it up to date (automatic)

`.github/workflows/deploy.yml` runs on every push **and daily at 07:17 IST**. It runs
`scripts/sync_youtube.py`, commits any catalog changes, then rebuilds and deploys.

- Without credentials the sync uses YouTube's public RSS feeds (new uploads with exact dates and full descriptions).
- Add a repository secret `YOUTUBE_API_KEY` (YouTube Data API v3) to refresh the whole back catalogue:
  exact dates, descriptions and view counts for every video, plus new playlists.

Run it locally with `python3 scripts/sync_youtube.py`. Page URLs (slugs) are assigned once and never change.

## Local development

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages (GitHub Actions)

- **Enable Pages**: GitHub repo → **Settings** → **Pages** → **Source** = **GitHub Actions**
- **Workflow**: `.github/workflows/deploy.yml` deploys on every push to `main`
- **Verify URL**: `https://manifoldailearning.github.io/nachiketh-murthy-resources/`

## Ingest workflow (YouTube + `inbox/next/`)

First time only (for PDF export):

```bash
npx playwright install
```

After publishing a YouTube video:

```bash
npm run ingest -- --youtube "<youtube_url>"
```

You must only touch `inbox/next/`:

- Replace `inbox/next/slides.html` (required)
- Replace `inbox/next/description.txt` (required)
- Optionally update `inbox/next/tags.txt` (comma-separated)

The script will:

- Extract `youtubeId` and title via YouTube oEmbed
- Generate a unique slug and pick the resource folder name
- Copy files into `public/resources/<slug>/`
- Convert `slides.html` → `slides.pdf`
- Add a new entry at the top of `videos.json` with the correct structure

**Do NOT** edit `videos.json` manually.  
**Do NOT** move files into `public/resources` yourself.

