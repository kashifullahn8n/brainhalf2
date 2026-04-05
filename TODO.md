# Brainhalf - Roadmap

## Completed

- [x] Next.js 16 App Router migration (from Vite/React Router)
- [x] SEO: Metadata API exports on all 27 routes
- [x] SEO: Open Graph, Twitter Cards, JSON-LD structured data
- [x] SEO: Dynamic robots.ts and sitemap.ts
- [x] Remove react-helmet, react-helmet-async, react-router-dom
- [x] Lambda integration for doc-to-pdf and OCR
- [x] Docker + docker-compose for backend
- [x] Rate limiting with slowapi
- [x] Redis caching layer
- [x] Google OAuth authentication
- [x] Blog system with admin editor (TipTap)
- [x] Freemium usage tracking per tool
- [x] Internationalization (EN, AR, DE, ES, FR)

## In Progress

- [ ] Google Search Console verification and sitemap submission
- [ ] Bing Webmaster Tools setup
- [ ] Google Analytics 4 integration

## Next Up

- [ ] Add `next/font` for Inter (replace Google Fonts link for better CWV)
- [ ] Image optimization: convert logo/og-image to WebP
- [ ] Add generateMetadata for dynamic blog posts (`/blog/[slug]`)
- [ ] Server-side blog list fetching with ISR (Incremental Static Regeneration)
- [ ] Add error boundaries to all page routes
- [ ] Implement proper loading.tsx skeletons for each route
- [ ] Add end-to-end tests (Playwright)
- [ ] Backend: add file size limits to upload endpoints
- [ ] Backend: add request validation with Pydantic V2 models
- [ ] Lambda: add CloudWatch monitoring and alarms
- [ ] CI/CD: GitHub Actions for build check on PR
