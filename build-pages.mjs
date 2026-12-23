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
  // Keep native lazy thumbnails below the fold out of the first image's network queue.
  if (!location.hash && !window.scrollY) {
    const html=document.documentElement
    html.classList.add('hero-pending')
    const resume=()=>html.classList.remove('hero-pending')
    const ready=e=>{
      if (e.target?.dataset?.slide) {resume();document.removeEventListener('load',ready,true)}
    }
    document.addEventListener('load',ready,true)
    for(const event of ['scroll','pointerdown','wheel','touchmove','keydown']) addEventListener(event,resume,{passive:true,once:true})
    setTimeout(resume,1250)
  }
  if (location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  try {if (sessionStorage.getItem('bbq-welcome')) return; sessionStorage.setItem('bbq-welcome','seen')} catch {}
  const events=['pointerdown','keydown','wheel','touchmove']
  const hide=()=>{
    document.documentElement.classList.remove('welcome')
    document.getElementById('intro')?.remove()
    document.removeEventListener('animationend',finish)
    for(const e of events) removeEventListener(e,hide)
  }
  const finish=e=>{ if(e.target.classList?.contains('bbqOpening')) hide() }
  document.documentElement.classList.add('welcome')
  for(const e of events) addEventListener(e,hide,{passive:true,once:true})
  document.addEventListener('animationend',finish)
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
await encode('bbq-brothers-192.png', 192, 92).toFile('docs/brand.webp')
for (const file of await readdir('public/hero')) {
  for (const w of [960, 1280, 1672]) {
    const target = file.replace('.webp', (w === 1672 ? '' : '-' + w) + '.avif')
    await sharp('public/hero/' + file)
      .resize({ width: w })
      .avif({ quality: 65, effort: 4 })
      .toFile('docs/hero/' + target)
  }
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
