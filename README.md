# guides

Small, mobile-first reading guides, published as a static site.

## Live

[AI papers every software engineer must read](https://guides.atharlogs.com/) — ten foundational papers, in the order they should be read. No ML background required. Unlocked from the post on X: paste the post link, then follow or skip.

## What is here

- `index.html` — the guide: ten lessons, arXiv links, a reading checklist, and the access gate
- `assets/og.png` — share card for link previews
- `_headers` — Cloudflare Pages security and cache headers
- `analytics-worker/` — first-party Cloudflare Worker + D1 visitor analytics
- `favicon.svg` — site icon

## Run locally

```sh
python3 -m http.server
```

Then open `http://localhost:8000`.

## Analytics

First-party, cookieless analytics run on Cloudflare Workers + D1 (`analytics-worker/`, database `guides-analytics`, Worker `athar-guides-analytics`). The page sends a tiny beacon on load; raw IPs are not stored, only a daily visitor hash. Hourly snapshots are saved outside the repo at `~/.hermes/guides-analytics/`.

## Adding another guide

The site is plain HTML, CSS and a few lines of JavaScript. No build step, no dependencies. The production host is Cloudflare Pages (project `athar-guides`), with `atharhive.github.io/guides` as a mirror.
