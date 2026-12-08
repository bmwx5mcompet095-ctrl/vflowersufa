import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'path';
import {defineConfig, loadEnv, Plugin} from 'vite';

function productionDistOptimization(siteUrl: string): Plugin {
  const normalizedSiteUrl = siteUrl.trim().replace(/\/+$/, '');

  return {
    name: 'vtsvetakh-dist-optimization',
    transformIndexHtml(html) {
      if (!normalizedSiteUrl) return html;
      return html
        .replace(
          'href="/images/hero-enthusiastov.webp"',
          'href="/images/hero-enthusiastov.webp"'
        )
        .replace(
          '<meta property="og:image" content="/images/hero-enthusiastov.webp" />',
          `<meta property="og:url" content="${normalizedSiteUrl}/" />\n    <meta property="og:image" content="${normalizedSiteUrl}/images/hero-enthusiastov.webp" />`
        )
        .replace(
          '<meta name="twitter:image" content="/images/hero-enthusiastov.webp" />',
          `<meta name="twitter:image" content="${normalizedSiteUrl}/images/hero-enthusiastov.webp" />`
        )
        .replace(
          '<link rel="canonical" id="canonical-link" href="/" />',
          `<link rel="canonical" id="canonical-link" href="${normalizedSiteUrl}/" />`
        )
        .replace(
          '"image": "/images/hero-enthusiastov.webp"',
          `"url": "${normalizedSiteUrl}/",\n        "image": "${normalizedSiteUrl}/images/hero-enthusiastov.webp"`
        );
    },
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;

      // Remove unreferenced raw attachment folder (~39 MB) from production dist/
      const rawAttachmentsDir = path.join(distDir, 'assets', 'aistudio');
      if (fs.existsSync(rawAttachmentsDir)) {
        fs.rmSync(rawAttachmentsDir, {recursive: true, force: true});
      }

      // Remove unreferenced legacy interior photos from dist/images/
      for (const legacyImg of [
        'shop-counter.webp',
        'shop-lounge.webp',
        'shop-showcase.webp',
      ]) {
        const legacyPath = path.join(distDir, 'images', legacyImg);
        if (fs.existsSync(legacyPath)) {
          fs.rmSync(legacyPath, {force: true});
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
