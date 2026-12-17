import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const output = new URL('./public/', import.meta.url);
const publicFiles = [
  '404.html', 'ads.txt', 'api-docs.html', 'bandeira-brasil.webp', 'capa.css', 'dados.json', 'desemprego-no-brasil.html',
  'fontes.json', 'index.html', 'indicadores.js', 'inflacao-no-brasil.html',
  'leituras.css', 'leituras.js', 'manifest.webmanifest', 'metodologia.html',
  'pib-bahia-salvador.html', 'privacidade.html', 'robots.txt', 'sitemap.xml', 'sw.js',
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await Promise.all(publicFiles.map(file => cp(new URL(file, root), new URL(file, output))));

const { headers } = JSON.parse(await readFile(new URL('vercel.json', root), 'utf8'));
const staticHeaders = headers.map(rule => {
  const path = rule.source === '/(.*)' ? '/*' : rule.source;
  return [path, ...rule.headers.map(({ key, value }) => '  ' + key + ': ' + value)].join('\n');
});
await writeFile(new URL('_headers', output), staticHeaders.join('\n\n') + '\n');
await writeFile(new URL('_redirects', output), '/ /index.html 200\n');
