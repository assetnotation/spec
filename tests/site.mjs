// The published site: llms.txt only points to files that exist, and the
// sitemap plugin stays on so every page is listed for crawlers.
import { readFileSync, readdirSync, existsSync } from 'node:fs';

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
// The links name the newest normative version, and the three of them the same one.
const parVersion = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};
const derniere = readdirSync(new URL('versions/', racine))
  .map((nom) => nom.match(/^(\d+\.\d+\.\d+)\.md$/)?.[1])
  .filter(Boolean)
  .sort(parVersion)
  .at(-1);
for (const ressource of [`versions/${derniere}.html`, `schema/${derniere}/`, `tests/conformance/${derniere}.json`]) {
  if (!llms.includes(`https://assetnotation.org/${ressource}`)) fautes.push(`llms.txt: does not point to ${ressource}`);
}

if (!/^\s+- jekyll-sitemap$/m.test(lire('_config.yml'))) fautes.push('_config.yml: jekyll-sitemap is off');
if (existsSync(new URL('robots.txt', racine))) fautes.push('robots.txt: would replace the generated one');

if (fautes.length) {
  console.error(fautes.join('\n'));
  process.exit(1);
}
console.log('site: llms.txt and sitemap ok');
