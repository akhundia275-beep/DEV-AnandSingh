export const pages = import.meta.env.MODE === 'pages'
export const asset = (file) => import.meta.env.BASE_URL + file
export const service = 'https://bbq-brothers-noida.atomicaphid16.chatgpt.site'
export const site = 'https://akhundia275-beep.github.io/DEV-AnandSingh/'
export const heroSizes = '(max-width: 740px) min(100vw, 426px), 112vw'
export const heroSet = (id, format = 'webp') =>
  pages
    ? [960, 1280, 1672]
        .map((w) => asset('hero/' + id + (w === 1672 ? '' : '-' + w) + '.' + format) + ' ' + w + 'w')
        .join(', ')
    : undefined

export const routes = {
  '/': [
    'BBQ Brothers | North Indian Restaurant in Sector 132, Noida',
    'Explore the BBQ Brothers menu in Sector 132, Noida. Browse chicken tandoori, fish tikka, vegetarian biryanis and more near The Royale Palace Banquet.',
  ],
  '/about': [
    'Our Kitchen & Chefs | BBQ Brothers, Noida',
    'Meet the founders, managers and chefs behind BBQ Brothers in Noida. Discover our charcoal grill, tandoor and vegetarian specials.',
  ],
  '/contact': [
    'Contact & Directions | BBQ Brothers, Sector 132, Noida',
    'Find BBQ Brothers near The Royale Palace Banquet in Sector 132, Noida, Uttar Pradesh 201304. Get directions or send our team a message.',
  ],
  '/cart': ['Your Cart | BBQ Brothers', 'Review your selected dishes and save a demo order.'],
  '/menu': ['Menu | BBQ Brothers, Noida', 'Browse the menu at BBQ Brothers in Noida.'],
}
export function metadata(path) {
  const [title, description] = routes[path] || ['Page not found | BBQ Brothers', '']
  const url = site + (path === '/' || path === '/menu' ? '' : path.slice(1) + '/')
  const image = site + (path === '/about' ? 'restaurant.webp' : 'hero/tandoori-1280.webp')
  const robots =
    routes[path] && !['/cart', '/menu'].includes(path)
      ? 'index,follow,max-image-preview:large'
      : 'noindex,follow'
  return { title, description, url, image, robots }
}
export function setMetadata(path) {
  const info = metadata(path)
  document.title = info.title
  if (!pages) return
  for (const [key, value] of Object.entries(info)) {
    for (const tag of document.querySelectorAll('[data-seo="' + key + '"]'))
      tag.setAttribute(tag.tagName === 'LINK' ? 'href' : 'content', value)
  }
  const schema = document.getElementById('restaurant-data')
  if (schema) schema.textContent = JSON.stringify(restaurant(path))
}
export function restaurant(path) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': site + '#restaurant',
    name: 'BBQ Brothers',
    url: site,
    menu: site + '#menu',
    image: [site + 'hero/tandoori-1280.webp', site + 'restaurant.webp'],
    logo: site + 'bbq-brothers-192.png',
    servesCuisine: ['North Indian', 'Barbecue'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Near The Royale Palace Banquet, Sector 132',
      addressLocality: 'Noida',
      addressRegion: 'Uttar Pradesh',
      postalCode: '201304',
      addressCountry: 'IN',
    },
    mainEntityOfPage: metadata(path).url,
  }
}
