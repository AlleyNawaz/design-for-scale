import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const requiredFiles = ['index.html', 'favicon.svg', 'robots.txt', 'sitemap.xml'];
const errors = [];

for (const file of requiredFiles) {
  const fullPath = path.join(distDir, file);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing required dist file: ${file}`);
    continue;
  }
  const size = fs.statSync(fullPath).size;
  if (size === 0) errors.push(`Empty dist file: ${file}`);
}

const assetsDir = path.join(distDir, 'assets');
if (!fs.existsSync(assetsDir) || fs.readdirSync(assetsDir).length === 0) {
  errors.push('Missing or empty dist/assets directory');
}

const indexHtml = fs.existsSync(path.join(distDir, 'index.html'))
  ? fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')
  : '';

for (const match of indexHtml.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
  const assetPath = path.join(distDir, match[1].replace(/^\//, ''));
  if (!fs.existsSync(assetPath)) {
    errors.push(`Broken asset reference in index.html: ${match[1]}`);
  }
}

const vercelCfg = JSON.parse(fs.readFileSync(path.resolve('vercel.json'), 'utf8'));
const hasRewrites = Array.isArray(vercelCfg.rewrites) && vercelCfg.rewrites.length > 0;
const hasHeaders = Array.isArray(vercelCfg.headers) && vercelCfg.headers.length > 0;
if (!hasRewrites) errors.push('vercel.json missing rewrites');
if (!hasHeaders) errors.push('vercel.json missing headers');

const assetCount = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir).length : 0;

console.log(
  JSON.stringify(
    {
      distDir,
      requiredFilesChecked: requiredFiles.length,
      assetCount,
      errors,
    },
    null,
    2,
  ),
);

if (errors.length > 0) {
  process.exit(1);
}
