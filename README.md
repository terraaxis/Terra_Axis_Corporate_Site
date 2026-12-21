# Terra Axis Group Website

Corporate portfolio and enquiry platform for **Terra Axis Group** (Dubai, UAE), **Terra Axis Global Resources** (UAE), **Gulf Minerals International Trading LLC** (Sohar, Oman) and **Terra Axis Technical Services** (Dubai, UAE).

## Quick Commands
- `npm install` — Install dependencies
- `npm run dev` — Start full-stack Express + Vite dev server on port 3000
- `npm test` — Run frontend & backend unit tests (`node:test`)
- `npm run lint` — TypeScript check (`tsc --noEmit`)
- `npm run build` — Build frontend (`dist/`) and Express server (`dist-server/server.js`)
- `npm start` — Run production server on `PORT` (default `8080`)

## Editing Master Data
All corporate content and master details live in modular files:
- `src/config/company.ts` — Office addresses, phone, WhatsApp base, corporate & Oman emails (note: internal enquiry recipient email is configured server-side only via `ENQUIRY_RECIPIENT`)
- `src/data/businesses.ts` — Business entities and scopes
- `src/data/products.ts` — Core commodities and custom supply
- `src/data/services.ts` — Full UAE technical services catalogue
- `src/data/quotationOptions.ts` — RFQ dropdowns, packaging matrix and upload limits
- `src/data/countries.ts` — World map coordinates and country/dial codes

## Adding Images
Place local photographs in `public/images/` or replace media entries inside `src/config/company.ts`. Any slot without a local photo gracefully displays a clean branded panel with no broken image icons.
