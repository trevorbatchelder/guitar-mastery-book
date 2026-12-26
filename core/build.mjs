// Builds one app of the string-instrument family from the core (this repo's index.html, which is Fretloom).
//   node core/build.mjs <app> <out-dir>
// core/apps/<app>/ holds the app's own parts, one file per region of index.html marked /*@core:name*/ … /*@end:name*/:
//   profile.js, data.js, mark.js, quest.js, refs.js, boss.js, story.js, skin.css. A region with no file keeps Fretloom's.
// The app's sw.js, manifest and icons are its own (in its repo); the build writes only index.html, and checks it parses.
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url)), [app, out] = process.argv.slice(2);
if (!app || !out) { console.error('usage: node core/build.mjs <app> <out-dir>'); process.exit(1); }
const dir = path.join(here, 'apps', app); let s = fs.readFileSync(path.join(here, '..', 'index.html'), 'utf8');
const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [], used = [];
s = s.replace(/\/\*@core:(\w+)\*\/\n([\s\S]*?)\/\*@end:\1\*\//g, (all, name, body) => {
  const f = files.find(x => x.replace(/\.[^.]+$/, '') === name); if (!f) return all;
  used.push(name); return `/*@core:${name}*/\n${fs.readFileSync(path.join(dir, f), 'utf8').replace(/\s*$/, '\n')}/*@end:${name}*/`; });
const unknown = files.filter(f => /\.(js|css)$/.test(f) && !used.includes(f.replace(/\.[^.]+$/, '')) && !/^gen-|\.test\./.test(f));
if (unknown.length) { console.error('no region for: ' + unknown.join(', ')); process.exit(1); }
// the name in the head, from the profile
const name = /name: '([^']+)'/.exec(s.slice(s.indexOf('/*@core:profile*/')))[1];
s = s.replace(/<title>[^<]*<\/title>/, `<title>${name}</title>`).replace(/(apple-mobile-web-app-title" content=")[^"]*/, `$1${name}`);
const color = /theme: '([^']+)'/.exec(s.slice(s.indexOf('/*@core:profile*/'), s.indexOf('/*@end:profile*/')));
if (color) s = s.replace(/(name="theme-color" content=")[^"]*/, `$1${color[1]}`);
for (const x of s.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(x[1]);
fs.writeFileSync(path.join(out, 'index.html'), s);
console.log(`${app}: ${used.length ? used.join(', ') : 'Fretloom as it is'} → ${path.join(out, 'index.html')} (${(s.length / 1e6).toFixed(2)} MB)`);
