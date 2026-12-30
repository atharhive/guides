# guides

Small, mobile-first reading guides, published as a static site.

## Live

[AI papers for software engineers](https://atharhive.github.io/guides/) — ten foundational papers, in the order they should be read. No ML background required.

## What is here

- `index.html` — the guide: ten lessons, arXiv links, and a reading checklist
- `assets/walkthrough-transcript.pdf` — the five-minute walkthrough that explains the reading order
- `assets/og.png` — share card for link previews
- `favicon.svg` — site icon

## Run locally

```sh
python3 -m http.server
```

Then open `http://localhost:8000`.

## Adding another guide

The site is plain HTML, CSS and a few lines of JavaScript. No build step, no dependencies. Deploy is GitHub Pages from `main`.
