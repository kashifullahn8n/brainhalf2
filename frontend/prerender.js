/**
 * Post-build prerender script.
 * Spins up a Vite preview server, visits each route with Puppeteer,
 * and saves the fully-rendered HTML back to dist/.
 *
 * Usage: npm run build && node prerender.js
 */
import puppeteer from 'puppeteer-core';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { execSync } from 'child_process';
import { createServer as createHttpServer } from 'http';
import { readFileSync } from 'fs';

const ROUTES = [
  '/',
  '/cv-builder',
  '/extractor',
  '/extract-data-from-pdf-ai',
  '/pdf-merger',
  '/merge-pdf-online-free',
  '/document-to-pdf',
  '/convert-docx-to-pdf-fast',
  '/redaction-tool',
  '/ai-document-intelligence',
  '/blogs',
  '/contact-us',
  '/about',
  '/login',
  '/register',
  '/terms',
  '/privacy',
  '/disclaimer',
];

const DIST_DIR = join(import.meta.dirname, 'dist');
const PORT = 4999;

// Simple static server for the dist folder
function startStaticServer() {
  return new Promise((resolve) => {
    const server = createHttpServer((req, res) => {
      let filePath = join(DIST_DIR, req.url === '/' ? 'index.html' : req.url);

      // SPA fallback: if file doesn't exist, serve index.html
      if (!existsSync(filePath)) {
        filePath = join(DIST_DIR, 'index.html');
      } else if (existsSync(filePath) && !filePath.includes('.')) {
        filePath = join(DIST_DIR, 'index.html');
      }

      try {
        const content = readFileSync(filePath);
        const ext = filePath.split('.').pop();
        const mimeTypes = {
          html: 'text/html', js: 'application/javascript', css: 'text/css',
          json: 'application/json', png: 'image/png', webp: 'image/webp',
          svg: 'image/svg+xml', woff2: 'font/woff2',
        };
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
        res.end(content);
      } catch {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(PORT, () => {
      console.log(`Static server running at http://localhost:${PORT}`);
      resolve(server);
    });
  });
}

async function prerender() {
  const server = await startStaticServer();
  const baseUrl = `http://localhost:${PORT}`;

  const execPath = existsSync('/usr/bin/google-chrome')
    ? '/usr/bin/google-chrome'
    : '/usr/bin/chromium-browser';

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: execPath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  let success = 0;
  let failed = 0;

  for (const route of ROUTES) {
    try {
      const page = await browser.newPage();
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle0', timeout: 15000 });

      // Wait for React to render
      await page.waitForSelector('#root > *', { timeout: 10000 });
      // Extra settle time for helmet meta tags
      await new Promise(r => setTimeout(r, 1000));

      const html = await page.content();

      // Write prerendered HTML
      const filePath = route === '/'
        ? join(DIST_DIR, 'index.html')
        : join(DIST_DIR, route.slice(1), 'index.html');

      const dir = dirname(filePath);
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

      writeFileSync(filePath, html, 'utf-8');
      console.log(`  ✓ ${route}`);
      success++;

      await page.close();
    } catch (err) {
      console.error(`  ✗ ${route} — ${err.message}`);
      failed++;
    }
  }

  await browser.close();
  server.close();
  console.log(`\nDone: ${success} prerendered, ${failed} failed.`);
}

prerender().catch(console.error);
