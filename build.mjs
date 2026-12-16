// 打包成单个 HTML：双击即可播放，不需要服务器
import { build } from 'esbuild'; import fs from 'node:fs'; import http from 'node:http';
const run = async () => {
  const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2022', define: { __LAB__: process.env.LAB ? 'true' : 'false' }, legalComments: 'none', loader: { '.bin': 'binary', '.mp3': 'binary', '.webp': 'dataurl', '.jpg': 'dataurl' } });
  const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'); let css = '';
  for (const [fam, f] of [['Ma Shan Zheng', 'msz.woff2'], ['LXGW WenKai TC', 'wenkai.woff2'], ['Song SC', 'song.woff2']]) { const p = 'assets/' + f; if (fs.existsSync(p)) css += `@font-face{font-family:"${fam}";src:url(data:font/woff2;base64,${fs.readFileSync(p).toString('base64')}) format("woff2");font-display:block}`; }
  const html = fs.readFileSync('src/index.html', 'utf8').replaceAll('/*COVER*/', () => 'data:image/webp;base64,' + fs.readFileSync('assets/cover/cover.webp').toString('base64')).replace('/*FONTS*/', () => css).replace('/*JS*/', () => js); fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync(process.env.LAB || 'dist/index.html', html); return html;
};
const h = await run(); console.log('dist/index.html', (h.length / 1e6).toFixed(2), 'MB');
if (process.argv.includes('--serve')) http.createServer(async (q, s) => { try { const b = await run(); s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); s.end(b); } catch (e) { s.writeHead(500); s.end(String(e)); } }).listen(5173, () => console.log('http://localhost:5173'));
