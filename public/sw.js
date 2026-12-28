// Hors ligne : les pages déjà vues et toutes les leçons restent lisibles sans réseau.
const VERSION = new URL(self.location.href).searchParams.get('v') ?? 'dev'
const PAGES = `pages-${VERSION}`
const FILES = 'files-1' // Fichiers dont l'adresse change avec le contenu, et enregistrements.
const LESSONS = ['mi-en-sina','li','e','tomo-mi','seme','lon-tawa-tan','kama-sona','o-kute','pi','la','taso-anu','pilin','poka','kule','kasi','pipi','len','pan','nanpa','pakala','jan-ale','nimi-ale']
const TEXTS = ['jan-lina','waso-en-kala','jan-pi-ko-lete','pan-pi-mama-mi','ilo-pakala','kijetesantakalu-pi-tenpo-pimeja']
const routes = (lang) => ['', '/lessons', '/review', '/words', '/read', '/write', '/me', '/about', '/practice', ...LESSONS.flatMap((id) => [`/lessons/${id}`, `/lessons/${id}/practice`]), ...TEXTS.map((id) => `/read/${id}`)].map((p) => `/${lang}${p}`)
const isFile = (path) => path.startsWith('/_next/static/') || path.startsWith('/kalama/') || path.startsWith('/fonts/')

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== PAGES && name !== FILES) await caches.delete(name)
    await self.clients.claim()
  })())
})

async function keepFile(url) {
  const cache = await caches.open(FILES)
  if (await cache.match(url)) return
  const res = await fetch(url)
  if (!res.ok) return
  const copy = res.clone()
  await cache.put(url, res)
  // Une feuille de style appelle des polices : on les garde aussi.
  if (url.split('?')[0].endsWith('.css')) {
    const refs = [...(await copy.text()).matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => new URL(m[1], new URL(url, self.location.origin)).pathname)
    await each(refs.filter(isFile), keepFile)
  }
}
async function each(list, job, size = 6) {
  const todo = [...new Set(list)]
  await Promise.all(Array.from({ length: size }, async () => { while (todo.length) await job(todo.pop()).catch(() => {}) }))
}
async function keepPage(path) {
  const cache = await caches.open(PAGES)
  if (await cache.match(path)) return
  const res = await fetch(path)
  if (!res.ok || res.redirected) return
  const html = await res.clone().text()
  await cache.put(path, res)
  await each([...html.matchAll(/\/_next\/static\/[^"'\\\s<>)]+/g)].map((m) => m[0]), keepFile)
}

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'prepare' || !/^[a-z]{2}$/.test(event.data.lang)) return
  event.waitUntil((async () => {
    if (self.navigator.connection?.saveData) return
    await each(routes(event.data.lang), keepPage, 3)
    const words = await fetch('/kalama/index.json').then((r) => r.json()).catch(() => [])
    await each(words.map((w) => `/kalama/${w}.mp3`), keepFile, 4)
  })())
})

async function page(request) {
  const path = new URL(request.url).pathname
  const cache = await caches.open(PAGES)
  try {
    const res = await fetch(request)
    if (res.ok && !res.redirected) await cache.put(path, res.clone())
    return res
  } catch {
    const lang = path.split('/')[1] === 'fr' ? 'fr' : 'en'
    return (await cache.match(path)) ?? (await cache.match(`/${lang}`)) ?? (await cache.match('/fr')) ?? Response.error()
  }
}
async function file(request) {
  const cache = await caches.open(FILES)
  const path = new URL(request.url).pathname
  const hit = (await cache.match(request.url)) ?? (await cache.match(path, { ignoreSearch: true }))
  if (hit) return hit
  // Safari demande l'audio par morceaux : une réponse partielle ne se met pas en cache.
  const res = await fetch(request)
  if (res.status === 200) await cache.put(path, res.clone())
  return res
}
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (request.mode === 'navigate') event.respondWith(page(request))
  else if (isFile(url.pathname)) event.respondWith(file(request))
})
