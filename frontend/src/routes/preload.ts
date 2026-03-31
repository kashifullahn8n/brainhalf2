// Route-level code-splitting means the first navigation to a page downloads its JS chunk.
// On slower networks/instances this can look like the navbar/menu is "slow".
//
// We can prefetch route chunks on intent (hover/focus) and during idle time.

type Preloader = () => Promise<unknown>;

const preloaders: Array<{ match: (href: string) => boolean; preload: Preloader }> = [
  // Public pages
  { match: (href) => href === '/about', preload: () => import('../pages/About') },
  { match: (href) => href === '/contact-us', preload: () => import('../pages/Contact').then((m) => m) },
  { match: (href) => href === '/faq', preload: () => import('../pages/FAQPage') },

  // Auth
  { match: (href) => href === '/login', preload: () => import('../pages/Login').then((m) => m) },
  { match: (href) => href === '/register', preload: () => import('../pages/Signup').then((m) => m) },
  { match: (href) => href === '/password-forgot', preload: () => import('../pages/PasswordReset').then((m) => m) },
  { match: (href) => href.startsWith('/password-reset'), preload: () => import('../pages/PasswordReset').then((m) => m) },

  // Tools
  { match: (href) => href === '/cv-builder' || href.startsWith('/cv-builder/'), preload: () => import('../pages/CVBuilder/Root') },
  { match: (href) => href === '/extractor' || href === '/extract-data-from-pdf-ai', preload: () => import('../pages/Extractor').then((m) => m) },
  { match: (href) => href === '/pdf-merger' || href === '/merge-pdf-online-free', preload: () => import('../pages/PDFMerger') },
  { match: (href) => href === '/document-to-pdf' || href === '/convert-docx-to-pdf-fast', preload: () => import('../pages/DocToPDF') },
  { match: (href) => href === '/redaction-tool', preload: () => import('../pages/RedactionTool').then((m) => m) },
  { match: (href) => href === '/ai-doc-intelligence' || href === '/ai-document-intelligence', preload: () => import('../pages/AIDocIntelligence') },

  // Blog
  { match: (href) => href === '/blogs', preload: () => import('../pages/Blog/BlogList').then((m) => m) },
  { match: (href) => href.startsWith('/blog/'), preload: () => import('../pages/Blog/BlogDetail').then((m) => m) },

  // User
  { match: (href) => href === '/dashboard', preload: () => import('../pages/Dashboard') },
  { match: (href) => href === '/profile', preload: () => import('../pages/Profile') },

  // Admin
  { match: (href) => href === '/admin/blog-editor', preload: () => import('../pages/Blog/BlogAdmin').then((m) => m) },
  { match: (href) => href.startsWith('/admin/blog-editor/'), preload: () => import('../pages/Blog/BlogEditor').then((m) => m) },
];

/** Best-effort prefetch for a route chunk. Safe to call repeatedly. */
export function preloadRoute(href: string): void {
  // Ignore full URLs and non-app links.
  if (!href || href.startsWith('http') || href.startsWith('mailto:')) return;

  const hit = preloaders.find((p) => p.match(href));
  if (!hit) return;
  void hit.preload();
}

/** Prefetch a small set of common routes after the initial render (idle time). */
export function preloadCommonRoutes(): void {
  const run = () => {
    preloadRoute('/cv-builder');
    preloadRoute('/extractor');
    preloadRoute('/pdf-merger');
    preloadRoute('/blogs');
    preloadRoute('/ai-doc-intelligence');
    preloadRoute('/dashboard');
  };

  const ric = (window as any).requestIdleCallback as undefined | ((cb: () => void) => void);
  if (ric) ric(run);
  else window.setTimeout(run, 800);
}
