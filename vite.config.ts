import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'path';
import {defineConfig, loadEnv, Plugin} from 'vite';
import {CONFIG} from './src/data';

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function resolveAbsoluteAssetUrl(siteUrl: string, rawPath: string): string {
  const trimmed = rawPath.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return siteUrl ? `${siteUrl}${trimmed}` : trimmed;
}

function productionDistOptimization(siteUrl: string): Plugin {
  const normalizedSiteUrl = siteUrl.trim().replace(/\/+$/, '');

  return {
    name: 'vtsvetakh-dist-optimization',
    transformIndexHtml(html) {
      const shopName = CONFIG.shopName.trim();
      const city = CONFIG.city.trim();
      const address = CONFIG.address.trim();
      const subtitle = CONFIG.subtitle.trim();
      const bgColor = CONFIG.colors.background?.trim() || '#F6F3EF';
      const logo = CONFIG.logo.trim();
      const heroImage = CONFIG.heroImage.trim();

      const pageTitle = shopName
        ? `${shopName} — авторские букеты и доставка цветов${city ? ` (${city})` : ''}`
        : 'Цветочный магазин — букеты и доставка';
      const pageDescription =
        [shopName ? `Цветочный магазин «${shopName}»` : '', address, subtitle]
          .filter(Boolean)
          .join('. ') || 'Цветочный магазин';

      const canonicalHref = normalizedSiteUrl ? `${normalizedSiteUrl}/` : '/';
      const absHeroImage = resolveAbsoluteAssetUrl(normalizedSiteUrl, heroImage);

      const sameAs = [CONFIG.whatsapp, CONFIG.telegram, CONFIG.vk]
        .map((v) => v.trim())
        .filter(Boolean);

      const ldJson: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': ['LocalBusiness', 'Florist'],
        ...(shopName ? {name: shopName} : {}),
        ...(pageDescription ? {description: pageDescription} : {}),
        ...(CONFIG.phone.trim() ? {telephone: CONFIG.phone.trim()} : {}),
        ...(normalizedSiteUrl ? {url: canonicalHref} : {}),
        ...(absHeroImage ? {image: absHeroImage} : {}),
        ...(address || city
          ? {
              address: {
                '@type': 'PostalAddress',
                ...(address ? {streetAddress: address} : {}),
                ...(city ? {addressLocality: city} : {}),
                addressCountry: 'RU',
              },
            }
          : {}),
        ...(CONFIG.mapUrl.trim() ? {hasMap: CONFIG.mapUrl.trim()} : {}),
        ...(sameAs.length > 0 ? {sameAs} : {}),
        ...(CONFIG.ratingScore > 0
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: String(CONFIG.ratingScore),
                bestRating: '5',
              },
            }
          : {}),
      };

      const extraHeadTags: string[] = [];
      if (normalizedSiteUrl) {
        extraHeadTags.push(
          `    <meta property="og:url" content="${escapeAttr(canonicalHref)}" />`
        );
      }
      if (logo) {
        extraHeadTags.push(
          `    <link rel="icon" href="${escapeAttr(logo)}" />`,
          `    <link rel="apple-touch-icon" href="${escapeAttr(logo)}" />`
        );
      }
      if (heroImage) {
        const typeAttr = heroImage.endsWith('.webp')
          ? ' type="image/webp"'
          : '';
        extraHeadTags.push(
          `    <link rel="preload" as="image" href="${escapeAttr(heroImage)}"${typeAttr} fetchpriority="high" />`
        );
      }
      extraHeadTags.push(
        `    <script type="application/ld+json">${JSON.stringify(ldJson).replace(/</g, '\\u003c')}</script>`
      );

      return html
        .replace(
          /<meta name="theme-color" content="[^"]*" \/>/,
          `<meta name="theme-color" content="${escapeAttr(bgColor)}" />`
        )
        .replace(
          /<title>[^<]*<\/title>/,
          `<title>${escapeText(pageTitle)}</title>`
        )
        .replace(
          /<meta name="description" content="[^"]*" \/>/,
          `<meta name="description" content="${escapeAttr(pageDescription)}" />`
        )
        .replace(
          /<link rel="canonical" id="canonical-link" href="[^"]*" \/>/,
          `<link rel="canonical" id="canonical-link" href="${escapeAttr(canonicalHref)}" />`
        )
        .replace(
          /<meta property="og:site_name" content="[^"]*" \/>/,
          `<meta property="og:site_name" content="${escapeAttr(shopName)}" />`
        )
        .replace(
          /<meta property="og:title" content="[^"]*" \/>/,
          `<meta property="og:title" content="${escapeAttr(pageTitle)}" />`
        )
        .replace(
          /<meta property="og:description" content="[^"]*" \/>/,
          `<meta property="og:description" content="${escapeAttr(pageDescription)}" />`
        )
        .replace(
          /<meta property="og:image" content="[^"]*" \/>/,
          `<meta property="og:image" content="${escapeAttr(absHeroImage)}" />`
        )
        .replace(
          /<meta name="twitter:title" content="[^"]*" \/>/,
          `<meta name="twitter:title" content="${escapeAttr(pageTitle)}" />`
        )
        .replace(
          /<meta name="twitter:description" content="[^"]*" \/>/,
          `<meta name="twitter:description" content="${escapeAttr(pageDescription)}" />`
        )
        .replace(
          /<meta name="twitter:image" content="[^"]*" \/>/,
          `<meta name="twitter:image" content="${escapeAttr(absHeroImage)}" />`
        )
        .replace('</head>', `${extraHeadTags.join('\n')}\n  </head>`);
    },
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;

      const referencedPaths = new Set(
        [
          CONFIG.logo,
          CONFIG.heroImage,
          ...CONFIG.works.map((w) => w.src),
          ...CONFIG.bouquets.flatMap((b) => [b.photo, ...(b.images || [])]),
        ]
          .map((p) => p.trim())
          .filter((p) => p.startsWith('/'))
          .map((p) => path.resolve(distDir, p.slice(1)))
      );

      // Remove unreferenced raw attachment files from production dist/
      const rawAttachmentsDir = path.join(distDir, 'assets', 'aistudio');
      if (fs.existsSync(rawAttachmentsDir)) {
        for (const entry of fs.readdirSync(rawAttachmentsDir)) {
          const full = path.join(rawAttachmentsDir, entry);
          if (!referencedPaths.has(full)) {
            fs.rmSync(full, {recursive: true, force: true});
          }
        }
        if (fs.readdirSync(rawAttachmentsDir).length === 0) {
          fs.rmSync(rawAttachmentsDir, {recursive: true, force: true});
        }
      }

      // Keep only dist/images/* files referenced by CONFIG (plus logo.webp if any)
      const distImagesDir = path.join(distDir, 'images');
      if (fs.existsSync(distImagesDir)) {
        for (const entry of fs.readdirSync(distImagesDir)) {
          const full = path.join(distImagesDir, entry);
          if (!referencedPaths.has(full)) {
            fs.rmSync(full, {force: true});
          }
        }
      }

      // Replace placeholder domain in robots.txt and sitemap.xml when VITE_SITE_URL is configured
      if (normalizedSiteUrl) {
        for (const seoFile of ['robots.txt', 'sitemap.xml']) {
          const targetPath = path.join(distDir, seoFile);
          if (fs.existsSync(targetPath)) {
            const content = fs.readFileSync(targetPath, 'utf8');
            fs.writeFileSync(
              targetPath,
              content.replace(/https:\/\/YOUR-DOMAIN\.RU/g, normalizedSiteUrl),
              'utf8'
            );
          }
        }
      }
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = env.VITE_SITE_URL || '';

  return {
    plugins: [react(), productionDistOptimization(siteUrl)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      allowedHosts: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
