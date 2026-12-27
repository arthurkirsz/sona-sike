// Fabrique les icônes et les images de partage. Usage : node scripts/images.mjs http://localhost:3417
import { chromium } from '@playwright/test'
const base = process.argv[2] ?? 'http://localhost:3417'
const browser = await chromium.launch({ channel: 'chrome' })
const icon = async (size, name, radius, scale) => {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<body style="margin:0"><svg width="${size}" height="${size}" viewBox="0 0 64 64"><rect width="64" height="64" rx="${radius}" fill="#ffcf33"/><g transform="translate(32 32) scale(${scale})" fill="none" stroke="#1c1638" stroke-width="5.5"><circle r="20"/><circle r="8.5"/></g></svg>`)
  await page.screenshot({ path: `public/${name}.png`, omitBackground: true })
  await page.close()
}
await icon(180, 'icon-180', 0, 1)
await icon(192, 'icon-192', 15, 1)
await icon(512, 'icon-512', 15, 1)
await icon(512, 'icon-maskable', 0, 0.85)
for (const lang of ['fr', 'en']) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(`${base}/${lang}`)
  await page.addStyleTag({ content: `
    .top,.band,.foot,.hero .actions,.wall-read,.hero-text>p{display:none!important}
    .hero{height:630px;grid-template-columns:400px 1fr!important;gap:50px;padding:50px!important;align-items:center!important}
    .hero h1{font-size:62px!important}.hero-text::after{content:'sona sike';display:block;margin-top:28px;font-weight:800;font-size:32px}
    .wall-grid{grid-template-columns:repeat(13,1fr)!important}.wall-grid .g{font-size:36px!important}.wall-grid button{border:0!important}` })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: `public/og-${lang}.png` })
  await page.close()
}
await browser.close()
