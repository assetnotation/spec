// The published site: llms.txt only points to files that exist, and the
// sitemap plugin stays on so every page is listed for crawlers.
import { readFileSync, existsSync } from 'node:fs';

const racine = new URL('../', import.meta.url);
const lire = (chemin) => readFileSync(new URL(chemin, racine), 'utf8');
const fautes = [];

const llms = lire('llms.txt');
if (!llms.startsWith('# Asset Notation\n')) fautes.push('llms.txt: missing title');
for (const [, chemin] of llms.matchAll(/\]\(https:\/\/assetnotation\.org\/([^)]+)\)/g)) {
  if (/README\.html$/.test(chemin)) fautes.push(`llms.txt: ${chemin} is served as index.html`);
  const source = chemin.endsWith('/') ? `${chemin}README.md` : chemin.replace(/\.html$/, '.md');
  if (!existsSync(new URL(source, racine))) fautes.push(`llms.txt: ${chemin} has no source file`);
}
if (!/^\s+- jekyll-sitemap$/m.test(lire('_config.yml'))) fautes.push('_config.yml: jekyll-sitemap is off');
if (existsSync(new URL('robots.txt', racine))) fautes.push('robots.txt: would replace the generated one');

if (fautes.length) {
  console.error(fautes.join('\n'));
  process.exit(1);
}
console.log('site: llms.txt and sitemap ok');
