// Build the single-file edition from this folder. Only Node built-ins are used.
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');

function dataURI(file, mime) {
  return 'data:' + mime + ';base64,' + readFileSync(join(root, file)).toString('base64');
}

function escapeHTML(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
}

// The export keeps the same script order and runs without filesystem requests.
const policy = [
  "default-src 'none'", "connect-src 'none'", "img-src data:", "font-src data:",
  "media-src data: blob:", "script-src 'unsafe-inline'", "style-src 'unsafe-inline'",
  "object-src 'none'", "base-uri 'none'"
].join('; ');
let page = read('legacy.html');
const charset = '<meta charset="utf-8">';
if (!page.includes(charset)) throw new Error('Missing UTF-8 declaration in index.html');
page = page.replace(charset, charset + '\n<meta http-equiv="Content-Security-Policy" content="' + policy + '">');
page = page.replaceAll('lotus.svg', dataURI('lotus.svg', 'image/svg+xml'));

const css = read('walk.css').replace(
  /url\(\s*['"]?(type\/[\w.-]+\.woff)['"]?\s*\)/g,
  (_, font) => 'url("' + dataURI(font, 'font/woff') + '") format("woff")'
);
page = page.replace('<link rel="stylesheet" href="walk.css">', () => '<style>\n' + css + '\n</style>');

let count = 0;
page = page.replace(/<script src="([\w.-]+\.js)"><\/script>/g, (_, filename) => {
  count++;
  const text = read(filename);
  if (/<\/script/i.test(text)) throw new Error('Escape the closing script tag in ' + filename);
  return '<script>\n// ' + filename + '\n' + text + '\n</script>';
});

const credits = readdirSync(join(root, 'type')).filter(name => name.endsWith('-OFL.txt')).sort()
  .map(name => name + '\n' + read(join('type', name))).join('\n\n');
if (!credits) throw new Error('Font licenses missing in type/');
page = page.replace('</body>', () =>
  '<template id="font-licenses"><pre>' + escapeHTML(credits) + '</pre></template>\n</body>'
);
if (!count || !page.includes('<style>') || /<(?:link|img|script)\b[^>]*\b(?:src|href)=["'](?!data:)/i.test(page)) {
  throw new Error('Check the stylesheet, script and image paths in index.html. Some assets were not embedded.');
}
const directory = join(root, 'build');
mkdirSync(directory, { recursive: true });
const output = join(directory, 'Dalada-Maligawa-3D.html');
writeFileSync(output, page, 'utf8');
console.log('Built', output, 'with', count, 'scripts.');
