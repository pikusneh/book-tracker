# Leafmark Book Tracker

Leafmark is a warm editorial reading tracker for recording reading progress,
organizing books across shelves, and planning future product ideas.

## Features

- Update a book by page number and see its percentage change immediately.
- Search the library by title, author, or genre.
- Move books among Reading, Want to read, and Finished shelves.
- Explore a feature roadmap, vote on ideas, and add suggestions.
- Responsive layout with original artwork and book-cover illustrations.

The current version is an interactive prototype. Data is held in browser memory
and resets when the page reloads.

## Run locally

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Open the local address printed by Vite.

## Build

```bash
npm run build
```

The project uses [Vinext](https://github.com/cloudflare/vinext) and produces a
Cloudflare-compatible Worker artifact in `dist/`.

## Next development milestone

Add persistent storage for books, shelves, reading sessions, and user-specific
progress, then connect a book metadata provider such as Open Library.
