# guides

Small, mobile-first reading guides, published as a static site.

## Live

[AI papers every software engineer must read](https://guides.atharlogs.com/) — ten foundational papers, in the order they should be read. No ML background required. Unlocked from the post on X: paste the post link, then follow or skip.

## What is here

- `index.html` — the guide: ten lessons, arXiv links, a reading checklist, and the access gate
- `assets/og.png` — share card for link previews
- `_headers` — Cloudflare Pages security and cache headers
- `favicon.svg` — site icon

## Run locally

```sh
python3 -m http.server
```

Then open `http://localhost:8000`.

## Analytics

Cloudflare Web Analytics is enabled on the Cloudflare Pages project and its beacon is injected at deploy time. The hourly VPS snapshot script pulls Cloudflare RUM data into `~/.hermes/guides-analytics/`, outside the repo.

## Adding another guide

The site is plain HTML, CSS and a few lines of JavaScript. No build step, no dependencies. The production host is Cloudflare Pages (project `athar-guides`), with `atharhive.github.io/guides` as a mirror.
