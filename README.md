## eBay Book Hunter

This is a Next.js and TypeScript app for searching eBay book listings from manual input.

The current MVP supports:

- manual entry for book title, author, or both
- search through a server-side eBay integration point
- result ordering with UK listings first and prices sorted from lowest to highest
- a demo fallback when eBay API credentials are not configured yet

## Getting Started

1. Install dependencies if needed:

```bash
npm install
```

2. Create a local environment file:

```bash
copy .env.example .env.local
```

3. Add your eBay API credentials to `.env.local`:

```dotenv
EBAY_CLIENT_ID=your-client-id
EBAY_CLIENT_SECRET=your-client-secret
EBAY_MARKETPLACE_ID=EBAY_GB
```

4. Start the development server:

```bash
npm run dev
```

5. Open `http://localhost:3000`.

If the eBay credentials are missing or invalid, the UI will show demo results so the manual flow can still be reviewed.

## Notes

- The server route is implemented at `src/app/api/search/route.ts`.
- The eBay lookup and UK-first sorting logic live in `src/lib/book-search.ts`.
- The manual search interface lives in `src/components/book-hunter.tsx`.

## Next Steps

- add Excel upload and parsing
- add ISBN-based matching before title and author fallback
- store searches and shortlist interesting listings
