import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { App } from './App'
import { Welcome } from './Opening'
import { metadata, restaurant, site, asset, heroSet, heroSizes } from './seo.js'
export { site }
export function render(path) {
  const base = import.meta.env.BASE_URL
  const data = metadata(path)
  const app = renderToString(
    <StaticRouter basename={base} location={base + path.slice(1)}>
      <App />
    </StaticRouter>,
  )
  const meta = renderToStaticMarkup(
    <>
      <title>{data.title}</title>
      <link rel="sitemap" type="application/xml" href={site + 'sitemap.xml'} />
      <meta name="description" content={data.description} data-seo="description" />
      <meta name="robots" content={data.robots} data-seo="robots" />
      <link rel="canonical" href={data.url} data-seo="url" />
      <meta property="og:site_name" content="BBQ Brothers" />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="en_IN" />
      {['title', 'description', 'url', 'image'].map((k) => (
        <meta key={k} property={'og:' + k} content={data[k]} data-seo={k} />
      ))}
      <meta name="twitter:card" content="summary_large_image" />
      {['title', 'description', 'image'].map((k) => (
        <meta key={k} name={'twitter:' + k} content={data[k]} data-seo={k} />
      ))}
      <script
        id="restaurant-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurant(path)) }}
      />
    </>,
  )
  const preload =
    path === '/'
      ? '<link rel="preload" as="image" type="image/avif" href="' +
        asset('hero/tandoori.avif') +
        '" imagesrcset="' +
        heroSet('tandoori', 'avif') +
        '" imagesizes="' +
        heroSizes +
        '" fetchpriority="high">'
      : ''
  const intro = path === '/' ? '<div id="intro">' + renderToStaticMarkup(<Welcome />) + '</div>' : ''
  return { app, head: preload + meta, intro }
}
