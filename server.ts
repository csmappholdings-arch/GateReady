import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { getPageHtmlContent, getNotFoundPageHtml } from './src/pages/serverPagesHtml';
import { getAirlineGuideByAnySlug } from './src/data/airlineGuidesData';
import { buildStructuredDataGraph, getCanonicalUrl } from './src/pages/structuredData';
import {
  AppLang,
  buildHreflangHtml,
  detectLangFromPath,
  getCanonicalPathForLang,
  localizePath,
  stripLangPrefix
} from './src/i18n/config';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// Runtime Environment requires dev server on port 3000 (nginx listens on 8080 and proxies to 3000)
const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '10mb' }));

// Enable CORS and preflight handling for all API endpoints
app.use((req: Request, res: Response, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// Cached reusable test account for Ethereal fallback when no live SMTP / Resend key is provided
let cachedTestAccount: any = null;

async function getTestTransporter() {
  if (!cachedTestAccount) {
    cachedTestAccount = await nodemailer.createTestAccount();
    console.log('[EmailService] Created test mailbox:', cachedTestAccount.user);
  }
  return nodemailer.createTransport({
    host: cachedTestAccount.smtp.host,
    port: cachedTestAccount.smtp.port,
    secure: cachedTestAccount.smtp.secure,
    auth: {
      user: cachedTestAccount.user,
      pass: cachedTestAccount.pass
    }
  });
}

// API Route: Send Packing List
app.post('/api/send-packing-list', async (req: Request, res: Response) => {
  try {
    const { email, tripName, formattedText, formattedHtml } = req.body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }

    const cleanEmail = email.trim();
    const cleanTripName = (tripName || 'Your Travel Trip').trim();
    const subject = `Your GateReady Packing List — ${cleanTripName}`;
    const sender = process.env.SENDER_EMAIL || 'GateReady <onboarding@resend.dev>';

    // 1. Check for Resend API Key
    if (process.env.RESEND_API_KEY) {
      try {
        const resendResp = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: sender,
            to: [cleanEmail],
            subject,
            html: formattedHtml || `<pre>${formattedText}</pre>`,
            text: formattedText || 'Your GateReady Packing List'
          })
        });

        if (resendResp.ok) {
          const resendData = await resendResp.json();
          return res.json({
            success: true,
            provider: 'resend',
            id: resendData.id,
            message: `Packing list sent to ${cleanEmail}`
          });
        } else {
          const errText = await resendResp.text();
          console.warn('[Resend API Error]', errText);
        }
      } catch (err) {
        console.warn('[Resend Exception]', err);
      }
    }

    // 2. Check for SendGrid API Key
    if (process.env.SENDGRID_API_KEY) {
      try {
        const sgResp = await fetch('https://api.sendgrid.com/v3/mail/send', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: cleanEmail }] }],
            from: { email: process.env.SENDGRID_FROM_EMAIL || 'manifest@gateready.ca', name: 'GateReady' },
            subject,
            content: [
              { type: 'text/plain', value: formattedText || 'Your GateReady Packing List' },
              { type: 'text/html', value: formattedHtml || `<pre>${formattedText}</pre>` }
            ]
          })
        });

        if (sgResp.status === 202 || sgResp.ok) {
          return res.json({
            success: true,
            provider: 'sendgrid',
            message: `Packing list sent to ${cleanEmail}`
          });
        }
      } catch (err) {
        console.warn('[SendGrid Exception]', err);
      }
    }

    // 3. Check for Custom SMTP Host
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });

      const info = await transporter.sendMail({
        from: sender,
        to: cleanEmail,
        subject,
        text: formattedText,
        html: formattedHtml || `<pre>${formattedText}</pre>`
      });

      return res.json({
        success: true,
        provider: 'smtp',
        messageId: info.messageId,
        message: `Packing list sent to ${cleanEmail}`
      });
    }

    // 4. Reliable Real Test Mailer (Ethereal Email)
    const testTransporter = await getTestTransporter();
    const info = await testTransporter.sendMail({
      from: sender,
      to: cleanEmail,
      subject,
      text: formattedText,
      html: formattedHtml || `<pre>${formattedText}</pre>`
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`[Email Sent] Message ID: ${info.messageId}`);
    if (previewUrl) {
      console.log(`[Email Delivered Viewable URL]: ${previewUrl}`);
    }

    return res.json({
      success: true,
      provider: 'test-delivery',
      messageId: info.messageId,
      previewUrl: previewUrl || undefined,
      message: `Packing list sent to ${cleanEmail}`
    });
  } catch (error: any) {
    console.error('Failed to dispatch email:', error);
    return res.status(500).json({
      error: error.message || 'Failed to send packing list email'
    });
  }
});

// 301 Permanent Redirects: deprecated/alias routes (EN & FR)
app.get(['/feedback', '/feedback/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/contact/');
});
app.get(['/fr/feedback', '/fr/feedback/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/fr/contact/');
});

app.get(['/fee-calculator', '/fee-calculator/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/baggage-fee-calculator/');
});
app.get(['/fr/fee-calculator', '/fr/fee-calculator/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/fr/baggage-fee-calculator/');
});

app.get(['/airline-guides', '/airline-guides/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/airlines/');
});
app.get(['/fr/airline-guides', '/fr/airline-guides/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/fr/airlines/');
});

// Helper to resolve XML/text static files from public/ or dist/
function servePublicOrDistFile(res: Response, filename: string, contentType: string) {
  const publicPath = path.resolve(__dirname, 'public', filename);
  const distPath = path.resolve(__dirname, 'dist', filename);
  const resolved = fs.existsSync(publicPath) ? publicPath : distPath;
  if (fs.existsSync(resolved)) {
    res.setHeader('Content-Type', contentType);
    return res.sendFile(resolved);
  }
  return res.status(404).type('text/plain').send('Not Found');
}

function escapeAttr(val: string): string {
  return val.replace(/"/g, '&quot;');
}

// Setup Vite middleware in dev or static files in production
async function startServer() {
  let viteDevServer: any = null;

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    viteDevServer = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
  }

  // Explicit route for llms.txt (plain text/markdown, never SPA fallback)
  app.get('/llms.txt', (_req: Request, res: Response) => {
    return servePublicOrDistFile(res, 'llms.txt', 'text/plain; charset=utf-8');
  });

  // Explicit route for robots.txt
  app.get('/robots.txt', (_req: Request, res: Response) => {
    const publicRobotsPath = path.resolve(__dirname, 'public', 'robots.txt');
    const distRobotsPath = path.resolve(__dirname, 'dist', 'robots.txt');
    const robotsPath = fs.existsSync(publicRobotsPath) ? publicRobotsPath : distRobotsPath;
    if (fs.existsSync(robotsPath)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.sendFile(robotsPath);
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(
      'User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: Claude-User\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Perplexity-User\nAllow: /\n\nUser-agent: Google-Extended\nAllow: /\n\nUser-agent: CCBot\nAllow: /\n\nUser-agent: Applebot-Extended\nAllow: /\n\nSitemap: https://gateready.ca/sitemap.xml\n'
    );
  });

  // Explicit routes for sitemap index and EN/FR sub-sitemaps
  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    return servePublicOrDistFile(res, 'sitemap.xml', 'application/xml; charset=utf-8');
  });
  app.get('/sitemap-en.xml', (_req: Request, res: Response) => {
    return servePublicOrDistFile(res, 'sitemap-en.xml', 'application/xml; charset=utf-8');
  });
  app.get('/sitemap-fr.xml', (_req: Request, res: Response) => {
    return servePublicOrDistFile(res, 'sitemap-fr.xml', 'application/xml; charset=utf-8');
  });

  async function sendTemplatedPage(
    req: Request,
    res: Response,
    meta: ReturnType<typeof getNotFoundPageHtml>['meta'],
    bodyHtml: string,
    statusCode: number,
    robotsDirective?: string,
    lang: AppLang = 'en-CA'
  ): Promise<boolean> {
    const isFr = lang === 'fr-CA';
    const indexPath = isProduction
      ? path.resolve(__dirname, 'dist', 'index.html')
      : path.resolve(__dirname, 'index.html');

    if (!fs.existsSync(indexPath)) {
      return false;
    }

    let template = fs.readFileSync(indexPath, 'utf-8');

    template = template.replace(/<html\s+lang="[^"]*">/, `<html lang="${lang}">`);
    template = template.replace(
      /<meta\s+property="og:locale"\s+content=".*?"\s*\/?>/,
      `<meta property="og:locale" content="${isFr ? 'fr_CA' : 'en_CA'}" />`
    );

    template = template.replace(/<title>.*?<\/title>/, `<title>${meta.title}</title>`);
    template = template.replace(
      /<meta\s+name="description"\s+content=".*?"\s*\/?>/,
      `<meta name="description" content="${escapeAttr(meta.description)}" />`
    );
    template = template.replace(
      /<meta\s+name="keywords"\s+content=".*?"\s*\/?>/,
      `<meta name="keywords" content="${escapeAttr(meta.keywords)}" />`
    );
    if (robotsDirective) {
      if (/<meta\s+name="robots"\s+content=".*?"\s*\/?>/i.test(template)) {
        template = template.replace(
          /<meta\s+name="robots"\s+content=".*?"\s*\/?>/i,
          `<meta name="robots" content="${robotsDirective}" />`
        );
      } else {
        template = template.replace('</head>', `<meta name="robots" content="${robotsDirective}" />\n  </head>`);
      }
    }
    template = template.replace(
      /<meta\s+property="og:title"\s+content=".*?"\s*\/?>/,
      `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
    );
    template = template.replace(
      /<meta\s+property="og:description"\s+content=".*?"\s*\/?>/,
      `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
    );
    const canonicalUrl = getCanonicalUrl(meta.path, lang);
    template = template.replace(
      /<meta\s+property="og:url"\s+content=".*?"\s*\/?>/,
      `<meta property="og:url" content="${canonicalUrl}" />`
    );
    template = template.replace(
      /<meta\s+property="og:image"\s+content=".*?"\s*\/?>/,
      `<meta property="og:image" content="https://gateready.ca/thumbnail.jpg" />`
    );
    template = template.replace(
      /<meta\s+name="twitter:title"\s+content=".*?"\s*\/?>/,
      `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
    );
    template = template.replace(
      /<meta\s+name="twitter:description"\s+content=".*?"\s*\/?>/,
      `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
    );
    template = template.replace(
      /<meta\s+name="twitter:image"\s+content=".*?"\s*\/?>/,
      `<meta name="twitter:image" content="https://gateready.ca/thumbnail.jpg" />`
    );
    template = template.replace(
      /<link\s+rel="canonical"\s+href=".*?"\s*\/?>/,
      `<link rel="canonical" href="${canonicalUrl}" />`
    );

    const localizedRoute = localizePath(meta.path, lang);
    const hreflangTags = buildHreflangHtml(localizedRoute);
    if (/<!-- HREFLANG_START -->[\s\S]*?<!-- HREFLANG_END -->/.test(template)) {
      template = template.replace(
        /<!-- HREFLANG_START -->[\s\S]*?<!-- HREFLANG_END -->/,
        `<!-- HREFLANG_START -->\n    ${hreflangTags}\n    <!-- HREFLANG_END -->`
      );
    } else {
      template = template.replace('</head>', `    ${hreflangTags}\n  </head>`);
    }

    const jsonLdScript = `<script id="gateready-jsonld" type="application/ld+json">${JSON.stringify(
      buildStructuredDataGraph(meta, lang)
    )}</script>`;
    if (/<!-- JSONLD_START -->[\s\S]*?<!-- JSONLD_END -->/.test(template)) {
      template = template.replace(
        /<!-- JSONLD_START -->[\s\S]*?<!-- JSONLD_END -->/,
        `<!-- JSONLD_START -->\n    ${jsonLdScript}\n    <!-- JSONLD_END -->`
      );
    } else {
      template = template.replace('</head>', `${jsonLdScript}\n  </head>`);
    }

    if (/<!-- ROOT_CONTENT_START -->[\s\S]*?<!-- ROOT_CONTENT_END -->/.test(template)) {
      template = template.replace(
        /<!-- ROOT_CONTENT_START -->[\s\S]*?<!-- ROOT_CONTENT_END -->/,
        `<!-- ROOT_CONTENT_START -->${bodyHtml}<!-- ROOT_CONTENT_END -->`
      );
    } else {
      template = template.replace(
        /<div id="root">[\s\S]*?<\/div>/,
        `<div id="root"><!-- ROOT_CONTENT_START -->${bodyHtml}<!-- ROOT_CONTENT_END --></div>`
      );
    }

    if (!isProduction && viteDevServer) {
      template = await viteDevServer.transformIndexHtml(req.originalUrl, template);
    }

    if (robotsDirective) {
      res.setHeader('X-Robots-Tag', robotsDirective);
    }
    res.status(statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).send(template);
    return true;
  }

  function hasRealStaticFile(pathname: string): boolean {
    if (!pathname || pathname === '/' || pathname.endsWith('.php')) {
      return false;
    }
    const rel = pathname.replace(/^\/+/, '');
    if (!rel || rel.includes('..') || rel.startsWith('cache/') || rel.startsWith('storage/')) {
      return false;
    }
    const candidates = [
      path.resolve(__dirname, 'public', rel),
      path.resolve(__dirname, 'dist', rel)
    ];
    for (const candidate of candidates) {
      const publicRoot = path.resolve(__dirname, 'public');
      const distRoot = path.resolve(__dirname, 'dist');
      if (
        (candidate.startsWith(publicRoot + path.sep) || candidate.startsWith(distRoot + path.sep)) &&
        fs.existsSync(candidate) &&
        fs.statSync(candidate).isFile()
      ) {
        return true;
      }
    }
    return false;
  }

  // Pre-rendered HTML routes for all EN + FR informational pages, 42 airline guides, intent hubs, and true HTTP 404
  app.get('*', async (req: Request, res: Response, next) => {
    const pathname = req.path.replace(/\/+$/, '') || '/';
    if (
      pathname.startsWith('/api') ||
      pathname.startsWith('/@') ||
      pathname.startsWith('/__vite') ||
      pathname.startsWith('/src/') ||
      pathname.startsWith('/node_modules/') ||
      pathname.startsWith('/assets/') ||
      hasRealStaticFile(pathname)
    ) {
      return next();
    }

    const lang = detectLangFromPath(pathname);
    const basePath = stripLangPrefix(pathname).replace(/\/+$/, '') || '/';

    // Known app workspace route (/dashboard or /fr/dashboard): serve SPA shell cleanly (200 OK, noindex)
    if (basePath === '/dashboard') {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      return next();
    }

    // Explicitly reject bogus/legacy dotted paths (e.g. .php), /cache/*, /storage/* as HTTP 404
    const isSuspiciousOrMissingAsset =
      pathname.includes('.') ||
      pathname === '/cache' ||
      pathname.startsWith('/cache/') ||
      pathname === '/storage' ||
      pathname.startsWith('/storage/');

    if (!isSuspiciousOrMissingAsset && basePath.startsWith('/airlines/')) {
      // 301 Permanent Redirect for non-canonical airline guide URLs / aliases (both EN and FR)
      const slug = basePath.replace(/^\/airlines\//, '');
      if (slug) {
        const match = getAirlineGuideByAnySlug(slug);
        if (match && !match.isCanonical) {
          return res.redirect(301, getCanonicalPathForLang(match.guide.canonicalPath, lang));
        }
      }
    }

    const pageData = isSuspiciousOrMissingAsset ? null : getPageHtmlContent(basePath, lang);
    try {
      if (pageData) {
        const sent = await sendTemplatedPage(req, res, pageData.meta, pageData.bodyHtml, 200, undefined, lang);
        if (sent) return;
        return next();
      }

      // Unrecognized path (including .php probes, /cache/*, /storage/*, unknown /fr/... or /airlines/<unknown> slugs): return true HTTP 404 + noindex, nofollow
      const notFound = getNotFoundPageHtml(req.path, lang);
      const sent = await sendTemplatedPage(
        req,
        res,
        notFound.meta,
        notFound.bodyHtml,
        404,
        'noindex, nofollow',
        lang
      );
      if (sent) return;
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      return res.status(404).type('text/html').send(lang === 'fr-CA' ? '<h1>Page introuvable</h1>' : '<h1>Page not found</h1>');
    } catch (e) {
      next(e);
    }
  });

  if (!isProduction && viteDevServer) {
    app.use(viteDevServer.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', async (req: Request, res: Response) => {
      const pathname = req.path.replace(/\/+$/, '') || '/';
      const lang = detectLangFromPath(pathname);
      const basePath = stripLangPrefix(pathname).replace(/\/+$/, '') || '/';
      if (!pathname.includes('.') && (basePath === '/' || basePath === '/dashboard')) {
        if (basePath === '/dashboard') {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
          const dashPath =
            lang === 'fr-CA'
              ? path.resolve(__dirname, 'dist', 'fr', 'dashboard', 'index.html')
              : path.resolve(__dirname, 'dist', 'dashboard', 'index.html');
          if (fs.existsSync(dashPath)) {
            return res.sendFile(dashPath);
          }
        }
        const frIndex = path.resolve(__dirname, 'dist', 'fr', 'index.html');
        if (lang === 'fr-CA' && fs.existsSync(frIndex)) {
          return res.sendFile(frIndex);
        }
        return res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
      }
      const notFound = getNotFoundPageHtml(req.path, lang);
      const sent = await sendTemplatedPage(
        req,
        res,
        notFound.meta,
        notFound.bodyHtml,
        404,
        'noindex, nofollow',
        lang
      );
      if (!sent) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        const static404 = path.resolve(__dirname, 'dist', '404.html');
        if (fs.existsSync(static404)) {
          return res.status(404).sendFile(static404);
        }
        res.status(404).type('text/html').send('<h1>Page not found</h1>');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GateReady server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start GateReady server:', err);
  process.exit(1);
});
