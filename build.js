// Pembangun situs Kamus Istilah Serangga
// (c) Choirul Mahdianto - Informasi Serangga. Hak cipta dilindungi.
// Jalankan: node build.js  -> menghasilkan folder _site
const fs = require('fs');
const path = require('path');

const SITE = (process.env.SITE_URL || readCname() || 'https://choirulmahdianto.github.io/kamus-serangga').replace(/\/$/, '');
const BLOG = 'https://www.informasiserangga.com';
const OUT = '_site';
const TAHUN = new Date().getFullYear();

function readCname() {
  try { const c = fs.readFileSync('CNAME', 'utf8').trim(); return c ? 'https://' + c : ''; } catch (e) { return ''; }
}

const db = JSON.parse(fs.readFileSync('data/istilah.json', 'utf8'));
const KAT = db.kategori;
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const slugOf = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'istilah';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// susun data + slug unik
const used = new Set();
const items = db.istilah.map(r => {
  let u = slugOf(r[0]), n = 2;
  while (used.has(u)) u = slugOf(r[0]) + '-' + (n++);
  used.add(u);
  return { t: r[0], p: r[1], k: r[2], d: r[3], r: r[4] || [], u };
}).sort((a, b) => a.t.localeCompare(b.t, 'id', { sensitivity: 'base' }));
const byName = new Map(items.map(i => [i.t.toLowerCase(), i]));
const huruf = i => { const c = norm(i.t).charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };

function rm(p) { fs.rmSync(p, { recursive: true, force: true }); }
function write(p, s) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); }
function copy(src, dst) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); }

const CSS_HAL = `
:root{--h:#2f5d3a;--h2:#3f7a4d;--a:#b9791a;--bg:#fbf8f1;--k:#fffdf8;--i:#1f2a22;--m:#5f6b62;--l:#e6dfcf}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--i);font:17px/1.7 Georgia,"Times New Roman",serif}
a{color:var(--h2)}header.top{background:var(--h);color:#fff;padding:12px 18px;font-family:Arial,Helvetica,sans-serif}
header.top a{color:#fff;text-decoration:none;font-weight:700}header.top .in{max-width:980px;margin:0 auto;display:flex;gap:14px;align-items:center;flex-wrap:wrap;justify-content:space-between}
header.top form{display:flex;gap:6px}header.top input{font-size:15px;padding:7px 10px;border:0;border-radius:8px;min-width:0;width:220px}
header.top button{border:0;background:var(--a);color:#fff;border-radius:8px;padding:0 12px;font-weight:700;cursor:pointer}
main{max-width:980px;margin:0 auto;padding:22px 18px 40px}
.crumb{font-family:Arial,Helvetica,sans-serif;font-size:13px;color:var(--m);margin-bottom:14px}.crumb a{color:var(--m)}
.kartu{background:var(--k);border:1px solid var(--l);border-left:5px solid var(--c,#2f5d3a);border-radius:12px;padding:22px 24px}
h1{font-size:2.1em;line-height:1.15;margin:0;color:var(--i)}.pad{font-style:italic;color:var(--m);font-size:1.05em;margin-top:4px}
.kat{display:inline-block;font-family:Arial,Helvetica,sans-serif;font-size:12px;padding:3px 10px;border-radius:999px;background:var(--c,#2f5d3a);color:#fff;text-decoration:none;margin-top:10px}
.def{font-size:1.12em;margin:16px 0 0}h2{font-size:1.15em;color:var(--h);margin:28px 0 8px}
ul.rel{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px}ul.rel a{display:inline-block;background:#eef4ec;border:1px solid #d5e3d1;border-radius:999px;padding:4px 12px;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:14px}
ul.daftar{list-style:none;padding:0;margin:0}ul.daftar li{padding:9px 0;border-bottom:1px solid var(--l)}ul.daftar b a{text-decoration:none;color:var(--i)}ul.daftar span{color:var(--m);font-size:.92em}
.az{display:flex;flex-wrap:wrap;gap:4px;font-family:Arial,Helvetica,sans-serif;margin:10px 0}.az a{min-width:30px;text-align:center;padding:3px 0;border:1px solid var(--l);border-radius:6px;background:#fff;text-decoration:none;font-weight:700}
.nav2{display:flex;justify-content:space-between;gap:10px;font-family:Arial,Helvetica,sans-serif;font-size:14px;margin-top:26px}
footer{max-width:980px;margin:0 auto;padding:18px;border-top:1px solid var(--l);font-family:Arial,Helvetica,sans-serif;font-size:13px;color:var(--m)}
@media(max-width:600px){body{font-size:16px}h1{font-size:1.6em}.kartu{padding:16px}header.top input{width:150px}}
`;

function page({ title, desc, rel, body, jsonld, root }) {
  const canon = SITE + '/' + rel;
  return `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}"><meta property="og:type" content="website"><meta property="og:site_name" content="Kamus Istilah Serangga">
<link rel="stylesheet" href="${root}assets/halaman.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
<script async src="https://www.googletagmanager.com/gtag/js?id=G-EWTCLJL9SD"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-EWTCLJL9SD');</script>
</head><body>
<header class="top"><div class="in"><a href="${root}">Kamus Istilah Serangga</a>
<form action="${root}" method="get"><input name="q" type="search" placeholder="Cari istilah..." aria-label="Cari istilah"><button>Cari</button></form></div></header>
<main>${body}</main>
<footer>&copy; ${TAHUN} Choirul Mahdianto &middot; <a href="${BLOG}">Informasi Serangga</a> &middot; Kamus Istilah Serangga. Seluruh isi dilindungi hak cipta. Dilarang menyalin sebagian atau seluruh isi tanpa izin.</footer>
</body></html>`;
}

// ===== bangun =====
rm(OUT);
write(`${OUT}/assets/halaman.css`, CSS_HAL.trim() + '\n');
copy('assets/kamus.css', `${OUT}/assets/kamus.css`);
copy('assets/kamus.js', `${OUT}/assets/kamus.js`);
copy('assets/widget.js', `${OUT}/assets/widget.js`);

// tautan ke Identifikasi Serangga: takson yang punya halaman di identifikasi.informasiserangga.com
// (diambil saat build; bila gagal dimuat, kamus tetap dibangun tanpa tautan ini)
const IDF = 'https://identifikasi.informasiserangga.com/';
const idfTakson = new Map(); // nama huruf kecil -> id takson
try {
  const tk = process.env.IDF_DATA ? JSON.parse(fs.readFileSync(process.env.IDF_DATA, 'utf8'))
    : JSON.parse(require('child_process').execFileSync('curl', ['-sfL', '--max-time', '60', IDF + 'data/takson.json'], { encoding: 'utf8', maxBuffer: 1e8 }));
  for (const [id, t] of Object.entries(tk)) if (t.tingkat !== 'catatan') idfTakson.set(norm(t.kamus || t.nama), id);
} catch (e) { console.warn('Peringatan: data identifikasi tidak dapat dimuat, tautan identifikasi dilewati.'); }
for (const it of items) it.x = idfTakson.get(norm(it.t)) || '';

// tautan ke Pengendalian Hama Dunia: spesies yang punya profil hama utama
// (diambil saat build; bila gagal dimuat, kamus tetap dibangun tanpa tautan ini)
const PH = 'https://www.informasiserangga.com/p/pengendalian-hama-dunia.html#';
const phProfil = new Map(); // nama huruf kecil -> id profil
try {
  const pd = process.env.PH_DATA ? JSON.parse(fs.readFileSync(process.env.PH_DATA, 'utf8'))
    : JSON.parse(require('child_process').execFileSync('curl', ['-sfL', '--max-time', '90', 'https://pengendalian.informasiserangga.com/data/data.json'], { encoding: 'utf8', maxBuffer: 1e8 }));
  for (const h of pd.hama) for (const n of [h.s, h.s.replace(/ spp\.$/, ''), h.n]) if (!phProfil.has(norm(n))) phProfil.set(norm(n), h.id);
} catch (e) { console.warn('Peringatan: data pengendalian tidak dapat dimuat, tautan pengendalian dilewati.'); }
for (const it of items) it.h = phProfil.get(norm(it.t)) || '';

// data untuk aplikasi: tambahkan slug sebagai elemen ke-6
const dataOut = { judul: db.judul, pemilik: db.pemilik, kategori: KAT, istilah: items.map(i => i.h ? [i.t, i.p, i.k, i.d, i.r, i.u, i.x, i.h] : i.x ? [i.t, i.p, i.k, i.d, i.r, i.u, i.x] : [i.t, i.p, i.k, i.d, i.r, i.u]) };
write(`${OUT}/data/istilah.json`, JSON.stringify(dataOut));
write(`${OUT}/data/nama.json`, JSON.stringify(items.map(i => [i.t, i.u])));

const urls = [];

// halaman per istilah
for (const it of items) {
  const c = KAT[it.k] || ['Umum', '#2f5d3a'];
  const sekategori = items.filter(x => x.k === it.k && x !== it);
  const idx = sekategori.findIndex(x => x.t.localeCompare(it.t, 'id', { sensitivity: 'base' }) > 0);
  const start = Math.max(0, (idx < 0 ? sekategori.length : idx) - 4);
  const lain = sekategori.slice(start, start + 8);
  const rel = it.r.map(n => byName.get(n.toLowerCase())).filter(Boolean);
  const pos = items.indexOf(it), prev = items[pos - 1], next = items[pos + 1];
  const root = '../../';
  const desc = `${it.t} (${it.p}): ${it.d}`.slice(0, 300);
  const body = `
<div class="crumb"><a href="${root}">Kamus</a> &rsaquo; <a href="${root}kategori/${it.k.toLowerCase()}/">${esc(c[0])}</a> &rsaquo; ${esc(it.t)}</div>
<article class="kartu" style="--c:${c[1]}">
<h1>${esc(it.t)}</h1>
<div class="pad">${esc(it.p)}</div>
<a class="kat" href="${root}kategori/${it.k.toLowerCase()}/">${esc(c[0])}</a>
<p class="def">${esc(it.d)}</p>
</article>
${it.h ? `<h2>Pengendalian</h2><ul class="rel"><li><a href="${PH}${it.h}">Cara pengendalian ${esc(it.t)} di Pengendalian Hama Dunia &rarr;</a></li></ul>` : ''}
${it.x ? `<h2>Identifikasi</h2><ul class="rel"><li><a href="${IDF}takson/${it.x}.html">Kenali ciri ${esc(it.t)} di Identifikasi Serangga &rarr;</a></li></ul>` : ''}
${rel.length ? `<h2>Lihat juga</h2><ul class="rel">${rel.map(x => `<li><a href="${root}istilah/${x.u}/">${esc(x.t)}</a></li>`).join('')}</ul>` : ''}
${lain.length ? `<h2>Istilah lain dalam kategori ${esc(c[0])}</h2><ul class="rel">${lain.map(x => `<li><a href="${root}istilah/${x.u}/">${esc(x.t)}</a></li>`).join('')}</ul>` : ''}
<div class="nav2"><span>${prev ? `&larr; <a href="${root}istilah/${prev.u}/">${esc(prev.t)}</a>` : ''}</span><span><a href="${root}indeks/">Indeks A&ndash;Z</a></span><span>${next ? `<a href="${root}istilah/${next.u}/">${esc(next.t)}</a> &rarr;` : ''}</span></div>`;
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'DefinedTerm', name: it.t, alternateName: it.p, description: it.d,
    url: `${SITE}/istilah/${it.u}/`,
    inDefinedTermSet: { '@type': 'DefinedTermSet', name: 'Kamus Istilah Serangga', url: SITE + '/' }
  };
  write(`${OUT}/istilah/${it.u}/index.html`, page({ title: `${it.t} - Arti dan Definisi | Kamus Istilah Serangga`, desc, rel: `istilah/${it.u}/`, body, jsonld, root }));
  urls.push(`istilah/${it.u}/`);
}

// halaman kategori
for (const k of Object.keys(KAT)) {
  const list = items.filter(i => i.k === k);
  if (!list.length) continue;
  const root = '../../';
  const body = `<div class="crumb"><a href="${root}">Kamus</a> &rsaquo; Kategori</div>
<h1>${esc(KAT[k][0])}</h1><p>${list.length} istilah dalam kategori ini.</p>
<ul class="daftar">${list.map(i => `<li><b><a href="${root}istilah/${i.u}/">${esc(i.t)}</a></b> <span>&middot; ${esc(i.d.length > 140 ? i.d.slice(0, 140) + '...' : i.d)}</span></li>`).join('')}</ul>`;
  write(`${OUT}/kategori/${k.toLowerCase()}/index.html`, page({ title: `${KAT[k][0]} - Kamus Istilah Serangga`, desc: `Daftar ${list.length} istilah serangga kategori ${KAT[k][0]} beserta definisinya dalam bahasa Indonesia.`, rel: `kategori/${k.toLowerCase()}/`, body, root }));
  urls.push(`kategori/${k.toLowerCase()}/`);
}

// indeks A-Z
{
  const root = '../';
  const groups = {};
  items.forEach(i => { (groups[huruf(i)] = groups[huruf(i)] || []).push(i); });
  const keys = Object.keys(groups).sort();
  const body = `<div class="crumb"><a href="${root}">Kamus</a> &rsaquo; Indeks A&ndash;Z</div>
<h1>Indeks A&ndash;Z</h1><p>${items.length} istilah serangga dalam bahasa Indonesia.</p>
<div class="az">${keys.map(h => `<a href="#${h === '#' ? 'angka' : h}">${h}</a>`).join('')}</div>
${keys.map(h => `<h2 id="${h === '#' ? 'angka' : h}">${h}</h2><ul class="rel">${groups[h].map(i => `<li><a href="${root}istilah/${i.u}/">${esc(i.t)}</a></li>`).join('')}</ul>`).join('')}`;
  write(`${OUT}/indeks/index.html`, page({ title: 'Indeks A-Z - Kamus Istilah Serangga', desc: `Indeks lengkap ${items.length} istilah serangga dan entomologi dalam bahasa Indonesia, disusun dari A sampai Z.`, rel: 'indeks/', body, root }));
  urls.push('indeks/');
}

// beranda: aplikasi kamus
{
  const markup = fs.readFileSync('assets/kamus-markup.html', 'utf8');
  const body = `<div id="kamus-serangga" data-pemilik="Choirul Mahdianto &middot; Informasi Serangga" data-tahun="${TAHUN}" data-sumber="./">${markup}</div>
<p style="font-family:Arial,Helvetica,sans-serif;font-size:14px;margin-top:18px"><a href="indeks/">Lihat indeks A&ndash;Z semua istilah</a> &middot; ${Object.keys(KAT).map(k => `<a href="kategori/${k.toLowerCase()}/">${esc(KAT[k][0])}</a>`).join(' &middot; ')}</p>
<script src="assets/kamus.js"></script>`;
  const html = page({ title: 'Kamus Istilah Serangga - Ensiklopedia Entomologi Bahasa Indonesia', desc: `Kamus ${items.length} istilah serangga dan entomologi dalam bahasa Indonesia: anatomi, metamorfosis, taksonomi, perilaku, ekologi, hama, dan kesehatan.`, rel: '', body, root: './' })
    .replace('<link rel="stylesheet" href="./assets/halaman.css">', '<link rel="stylesheet" href="./assets/halaman.css"><link rel="stylesheet" href="./assets/kamus.css">');
  write(`${OUT}/index.html`, html);
  urls.unshift('');
}

// pengalihan lema lama yang diganti nama atau digabung (data: "alias" di istilah.json)
for (const [lama, baru] of Object.entries(db.alias || {})) {
  const t = byName.get(baru.toLowerCase()), u = slugOf(lama);
  if (!t || items.some(i => i.u === u)) continue;
  const url = `${SITE}/istilah/${t.u}/`;
  write(`${OUT}/istilah/${u}/index.html`, `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${esc(t.t)} | Kamus Istilah Serangga</title><link rel="canonical" href="${url}"><meta http-equiv="refresh" content="0; url=${url}"><meta name="robots" content="noindex"></head><body><p>Istilah ini kini bernama <a href="${url}">${esc(t.t)}</a>.</p></body></html>`);
}

write(`${OUT}/404.html`, page({ title: 'Halaman tidak ditemukan - Kamus Istilah Serangga', desc: 'Halaman tidak ditemukan.', rel: '404.html', root: '/', body: `<h1>Halaman tidak ditemukan</h1><p>Coba cari istilahnya lewat kotak pencarian di atas, atau buka <a href="${SITE}/">beranda kamus</a>.</p>` }));
write(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
if (fs.existsSync('CNAME')) copy('CNAME', `${OUT}/CNAME`);
write(`${OUT}/.nojekyll`, '');
console.log(`Selesai: ${items.length} istilah, ${urls.length} halaman, ${items.filter(i => i.x).length} bertaut ke identifikasi, ${items.filter(i => i.h).length} bertaut ke pengendalian, situs ${SITE}`);
