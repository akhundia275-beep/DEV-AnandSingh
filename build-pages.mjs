import { build } from 'vite'
import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises'
import sharp from 'sharp'
const base = '/DEV-AnandSingh/'
const options = { mode: 'pages', base, logLevel: 'warn' }
await build({ ...options, build: { outDir: '../docs', emptyOutDir: true } })
await build({
  ...options,
  build: {
    copyPublicDir: false,
    ssr: 'prerender.jsx',
    outDir: '../dist/ssr',
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: 'render.mjs' } },
  },
})
const { render, site } = await import('./dist/ssr/render.mjs')
const template = (await readFile('docs/index.html', 'utf8'))
  .replace(/<meta\s+name="description"[^>]*>/, '')
  .replace(/<title>.*?<\/title>/, '')
const startup = `<script>
(function(){
  if (location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  try {if (sessionStorage.getItem('bbq-welcome')) return; sessionStorage.setItem('bbq-welcome','seen')} catch {}
  const hide=()=>{document.documentElement.classList.remove('welcome');document.getElementById('intro')?.remove()}
  document.documentElement.classList.add('welcome')
  for(const e of ['pointerdown','keydown','wheel','touchmove'])addEventListener(e,hide,{passive:true,once:true})
  setTimeout(hide,620)
})()
</script>`
for (const path of ['/', '/about', '/contact', '/cart']) {
  const { head, app, intro } = render(path)
  const dir = 'docs' + path
  await mkdir(dir, { recursive: true })
  const out = template
    .replace(/<meta name="viewport"[^>]*>/, (viewport) => viewport + head + (intro ? startup : ''))
    .replace(
      '<div id="root"></div>',
      () =>
        intro +
        '<div id="root" data-route="' +
        (base + path.slice(1)).replace(/\/$/, '') +
        '">' +
        app +
        '</div>',
    )
  await writeFile(dir + '/index.html', out)
}
await mkdir('docs/menu', { recursive: true })
await writeFile(
  'docs/menu/index.html',
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Menu | BBQ Brothers</title><link rel="canonical" href="' +
    site +
    '"><meta http-equiv="refresh" content="0;url=../#menu"></head><body><a href="../#menu">Browse the menu</a></body></html>',
)
await writeFile(
  'docs/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ['', 'about/', 'contact/'].map((p) => '<url><loc>' + site + p + '</loc></url>').join('\n') +
    '</urlset>',
)
await writeFile('docs/.nojekyll', '')
await mkdir('docs/icons', { recursive: true })
const icons = [
  'tandoori',
  'fish-tikka',
  'chicken-tikka',
  'mutton-seekh',
  'bread-omelette',
  'momos',
  'rogan',
  'mutton-dum',
  'naan',
  'kathal',
  'samosa',
  'mojito',
]
const encode = (file, w, q) =>
  sharp('public/' + file)
    .resize({ width: w, withoutEnlargement: true })
    .webp({ quality: q, effort: 5, smartSubsample: true })
for (const name of icons)
  await encode('menu/' + name + '.webp', 108, 84).toFile('docs/icons/' + name + '.webp')
for (const file of await readdir('public/hero')) {
  for (const w of [960, 1280])
    await encode('hero/' + file, w, 88).toFile('docs/hero/' + file.replace('.webp', '-' + w + '.webp'))
}
for (const folder of ['menu', 'people']) {
  for (const file of await readdir('public/' + folder)) {
    const src = folder + '/' + file
    const target = 'docs/' + src
    const info = await stat('public/' + src)
    if (info.size < 35000) continue
    const buffer = await encode(src, folder === 'menu' ? 720 : 1080, 90).toBuffer()
    if (buffer.length < info.size) await writeFile(target, buffer)
  }
}
console.log('Built GitHub Pages with HTML routes and responsive images')
