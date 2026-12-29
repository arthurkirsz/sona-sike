import { expect, test, type Page } from '@playwright/test'
import { gloss, glyphHint } from '../content/glosses'
import { lessonById, type Sentence } from '../content/lessons'

const l1 = lessonById.get('mi-en-sina')!
const byFr = (fr: string): Sentence => l1.sentences.find((s) => s.fr === fr)!

/** Répond juste à toute la leçon, comme le ferait quelqu'un qui sait, avec une erreur volontaire. */
async function playLesson(page: Page, mistake = false) {
  let wrong = mistake
  for (let i = 0; i < 200; i++) {
    const done = page.getByRole('heading', { name: 'pona a!' })
    await expect(page.locator(`[data-step="${i}"]`).or(done)).toBeVisible()
    if (await done.isVisible()) return
    const ask = await page.locator('h1').innerText()
    if (ask === 'Que veut dire ce mot ?') {
      const word = await page.locator('.target').innerText()
      const good = page.getByRole('button', { name: gloss(word, 'fr'), exact: true })
      if (wrong) {
        wrong = false
        await page.locator('.options button').filter({ hasNotText: gloss(word, 'fr') }).first().click()
        await expect(page.getByText('Pas tout à fait')).toBeVisible()
      } else await good.click()
    } else if (ask === 'Que veut dire cette phrase ?') {
      const tp = await page.locator('.target').innerText()
      await page.getByRole('button', { name: l1.sentences.find((s) => s.tp === tp)!.fr, exact: true }).click()
    } else if (ask === 'Dis-le en toki pona') {
      const s = byFr(await page.locator('.target').innerText())
      for (const w of s.tp.split(' ')) await page.locator('.tiles').getByRole('button', { name: w, exact: true }).first().click()
      await page.getByRole('button', { name: 'Vérifier' }).click()
      await expect(page.getByText('Oui !')).toBeVisible()
    } else if (ask === 'Quel signe écrit ce mot ?') {
      await page.getByRole('button', { name: glyphHint(await page.locator('.target').innerText(), 'fr'), exact: true }).click()
    } else if (ask !== 'Nouveau mot') {
      // Écoute : le test n'entend pas. Il tente au clavier, et l'exercice raté revient mélangé.
      await page.keyboard.press('1')
    }
    await page.getByRole('button', { name: 'Continuer' }).click()
  }
  throw new Error('La leçon ne se termine pas')
}

test.beforeEach(async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (e) => problems.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()) })
  ;(page as Page & { problems?: string[] }).problems = problems
})
test.afterEach(async ({ page }, info) => {
  if (!info.title.includes('hors ligne') && !info.title.includes('404')) expect((page as Page & { problems?: string[] }).problems).toEqual([])
})

test('l’accueil suit la langue du navigateur et le mur se lit', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/fr$/)
  await page.getByRole('button', { name: /^pona :/ }).click()
  await expect(page.locator('.wall-read')).toContainText('bon, simple')
  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL(/\/en$/)
  await page.goto('/')
  await expect(page).toHaveURL(/\/en$/)
})

test('leçon, puis révision le lendemain, puis annulation', async ({ page }) => {
  test.slow()
  await page.clock.install({ time: new Date('2026-03-02T12:00:00') })
  await page.goto('/fr/lessons/mi-en-sina')
  await page.getByRole('link', { name: 'Commencer les exercices' }).first().click()
  await playLesson(page, true)
  await expect(page.getByText('6 mots sont dans tes révisions')).toBeVisible()

  await page.goto('/fr/review')
  await expect(page.getByText('Rien à réviser')).toBeVisible()

  await page.clock.setFixedTime(new Date('2026-03-03T12:00:00'))
  await page.reload()
  await expect(page.getByText('9 cartes restantes')).toBeVisible()
  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: /^Oublié/ })).toBeVisible()
  await page.keyboard.press('3')
  // Un mot raté pendant la leçon repasse dans la séance : le compte dépend du tirage, pas l'annulation.
  await expect(page.getByRole('button', { name: 'Annuler la dernière réponse' })).toBeVisible()
  await page.keyboard.press('u')
  await expect(page.getByRole('button', { name: 'Annuler la dernière réponse' })).toBeHidden()
  await expect(page.getByText('9 cartes restantes')).toBeVisible()

  // Une carte oubliée revient dans la séance.
  await page.getByRole('button', { name: 'Voir la réponse' }).click()
  await page.getByRole('button', { name: /^Oublié/ }).click()
  await expect(page.getByText('9 cartes restantes')).toBeVisible()
  await page.clock.resume()
  for (let i = 0; i < 60 && !(await page.getByText('Séance terminée').isVisible()); i++) {
    await page.getByRole('button', { name: 'Voir la réponse' }).click()
    await page.getByRole('button', { name: /^Su/ }).click()
    await expect(page.getByRole('button', { name: 'Voir la réponse' }).or(page.getByText('Séance terminée'))).toBeVisible()
  }
  await expect(page.getByText('Séance terminée')).toBeVisible()
})

test('la progression s’exporte, s’efface et se réimporte', async ({ page }) => {
  await page.goto('/fr/words/toki')
  await page.getByRole('button', { name: 'Ajouter à mes révisions' }).click()
  await expect(page.getByRole('button', { name: 'Dans tes révisions' })).toBeDisabled()
  await page.goto('/fr/me')
  const known = page.locator('.stats div', { hasText: 'mots commencés' }).locator('dd')
  await expect(known).toHaveText('1')
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter' }).click()])
  const path = await file.path()
  page.on('dialog', (d) => d.accept())
  await page.getByRole('button', { name: 'Effacer ma progression' }).click()
  await expect(known).toHaveText('0')
  await page.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') })
  await expect(page.getByText('n’est pas une sauvegarde')).toBeVisible()
  await page.locator('input[type=file]').setInputFiles(path)
  await expect(known).toHaveText('1')
})

test('le dictionnaire cherche dans les deux sens, accents ou pas', async ({ page }) => {
  await page.goto('/fr/words')
  const box = page.getByRole('searchbox')
  await box.fill('etoile')
  await expect(page.locator('.words b').first()).toHaveText('mun')
  await box.fill('kije')
  await expect(page.locator('.words li')).toHaveCount(1)
  await box.fill('zzz')
  await expect(page.getByText('Aucun mot pour')).toBeVisible()
})

test('on trouve son nom et on convertit un texte', async ({ page }) => {
  await page.goto('/fr/write')
  await page.getByLabel('Ton prénom ou ton surnom').fill('Marie')
  await expect(page.getByText('toki! mi jan Mali.')).toBeVisible()
  await page.getByLabel('Ajuste-le').fill('Tina')
  await expect(page.getByText('sons absents')).toBeVisible()
  await page.getByLabel('Ajuste-le').fill('Mawi')
  const [img] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Télécharger' }).click()])
  expect(img.suggestedFilename()).toBe('jan-Mawi.png')
  await page.getByLabel('Écris en toki pona').fill('mi bonjour')
  await expect(page.getByText('Mots inconnus, laissés de côté : bonjour')).toBeVisible()
})

test('un texte se lit mot à mot', async ({ page }) => {
  await page.goto('/fr/read/waso-en-kala')
  await page.locator('.reader').getByRole('button', { name: 'sewi', exact: true }).first().click()
  await expect(page.locator('.lookup')).toContainText('haut, ciel')
  await page.getByRole('button', { name: 'Traduire la ligne' }).first().click()
  await expect(page.getByText('L’oiseau est dans le ciel.')).toBeVisible()
  await page.getByText('sitelen pona', { exact: true }).click()
  await expect(page.locator('.reader.sitelen')).toBeVisible()
})

test('on passe une leçon connue, puis on pratique ses phrases', async ({ page }) => {
  test.slow()
  // On compte les sons réellement programmés par le navigateur.
  await page.addInitScript(() => {
    const w = window as unknown as { played: number }
    w.played = 0
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...a: Parameters<typeof start>) { w.played++; return start.apply(this, a) }
  })
  const played = () => page.evaluate(() => (window as unknown as { played: number }).played)
  await page.goto('/fr/practice')
  await expect(page.getByText('D’abord une leçon')).toBeVisible()
  await page.goto('/fr/lessons/mi-en-sina')
  await page.getByRole('button', { name: 'Écouter mi pona', exact: true }).click()
  await expect.poll(played).toBe(2)
  await page.getByRole('button', { name: 'Je la connais déjà' }).click()
  await page.getByRole('button', { name: 'Annuler' }).click()
  await page.getByRole('button', { name: 'Je la connais déjà' }).click()
  await expect(page.getByText('Leçon passée')).toBeVisible()
  await page.goto('/fr/lessons')
  await page.getByRole('link', { name: 'Pratiquer des phrases' }).click()
  const dictated = new Map<string, string[]>()
  for (let i = 0; i < 60; i++) {
    const done = page.getByRole('heading', { name: 'pona a!' })
    await expect(page.locator(`[data-step="${i}"]`).or(done)).toBeVisible()
    if (await done.isVisible()) break
    const ask = await page.locator('h1').innerText()
    if (ask === 'Que veut dire cette phrase ?') {
      const tp = (await page.locator('.target').innerText()).trim()
      await page.getByRole('button', { name: l1.sentences.find((s) => s.tp === tp)!.fr, exact: true }).click()
    } else if (ask === 'Dis-le en toki pona') {
      for (const w of byFr(await page.locator('.target').innerText()).tp.split(' ')) await page.locator('.tiles').getByRole('button', { name: w, exact: true }).first().click()
      await page.getByRole('button', { name: 'Vérifier' }).click()
      await expect(page.getByText('Oui !')).toBeVisible()
    } else {
      // Dictée : on se trompe, la phrase est donnée, puis on continue. Au retour, on la connaît.
      const tiles = (await page.locator('.tiles button').evaluateAll((all) => all.map((b) => b.lastChild!.textContent!))).sort()
      // Deux dictées peuvent avoir les mêmes étiquettes : on tire parmi les réponses déjà vues.
      const answers = dictated.get(tiles.join()) ?? []
      dictated.set(tiles.join(), answers)
      const tp = answers[Math.floor(Math.random() * answers.length)] ?? tiles[0]!
      const before = await played()
      await page.getByRole('button', { name: 'Écouter', exact: true }).click()
      await expect.poll(played).toBeGreaterThan(before)
      for (const w of tp.split(' ')) {
        const tile = page.locator('.tiles').getByRole('button', { name: w, exact: true })
        if (await tile.count()) await tile.first().click()
      }
      await page.getByRole('button', { name: 'Vérifier' }).click()
      const no = page.locator('.verdict.no b')
      if (await no.count()) { const right = await no.innerText(); if (!answers.includes(right)) answers.push(right) }
    }
    await page.getByRole('button', { name: 'Continuer' }).click()
  }
  await expect(page.getByText('du premier coup')).toBeVisible()
  await page.getByRole('button', { name: 'Dix autres phrases' }).click()
  await expect(page.locator('[data-step="0"]')).toBeVisible()
})

test('un entraînement est possible dès la première minute', async ({ page }) => {
  await page.goto('/fr/review')
  await expect(page.getByRole('heading', { name: 'Commence ton entraînement' })).toBeVisible()
  await page.getByRole('button', { name: 'Apprendre 5 nouveaux mots' }).click()
  const intro = page.getByRole('button', { name: 'Continuer', exact: true })
  const show = page.getByRole('button', { name: 'Voir la réponse' })
  let met = 0
  for (let i = 0; i < 80; i++) {
    const done = page.getByRole('heading', { name: 'Séance terminée' })
    await expect(intro.or(show).or(done)).toBeVisible()
    if (await done.isVisible()) break
    if (await intro.isVisible()) { met++; await intro.click(); continue }
    await show.click()
    await page.getByRole('button', { name: /^Su/ }).click()
  }
  expect(met).toBe(5)
  await page.getByRole('button', { name: 'S’entraîner en avance' }).click()
  await show.click()
  await expect(page.getByText('En avance :')).toBeVisible()
  await expect(page.getByRole('button', { name: /^Difficile/ })).toHaveCount(0)
})

test('un code retrouve la progression sur un autre appareil', async ({ page, browser }) => {
  await page.goto('/fr/words/toki')
  await page.getByRole('button', { name: 'Ajouter à mes révisions' }).click()
  await page.goto('/fr/me')
  await page.getByRole('button', { name: 'Créer mon code' }).click()
  await expect(page.getByText('Sauvegardé en ligne')).toBeVisible()
  const code = await page.locator('.sync-code').innerText()
  expect(code.replace(/ /g, '')).toMatch(/^[a-z2-7]{26}$/)

  const other = await (await browser.newContext({ locale: 'fr-FR' })).newPage()
  const known = (p: Page) => p.locator('.stats div', { hasText: 'mots commencés' }).locator('dd')
  await other.goto('/fr/words/pona')
  await other.getByRole('button', { name: 'Ajouter à mes révisions' }).click()
  await other.goto('/fr/me')
  await other.getByRole('button', { name: 'J’ai déjà un code' }).click()
  await other.getByLabel('Ton code').fill('trop court')
  await other.getByRole('button', { name: 'Retrouver ma progression' }).click()
  await expect(other.getByText('Ce code est incomplet')).toBeVisible()
  await other.getByLabel('Ton code').fill('a'.repeat(26))
  await other.getByRole('button', { name: 'Retrouver ma progression' }).click()
  await expect(other.getByText('Aucune progression ne correspond')).toBeVisible()
  await other.getByLabel('Ton code').fill(code.toUpperCase().replace(/ /g, '-'))
  await other.getByRole('button', { name: 'Retrouver ma progression' }).click()
  await expect(known(other)).toHaveText('2')
  await page.reload()
  await expect(known(page)).toHaveText('2')

  // Un effacement passe aussi d'un appareil à l'autre, sans que l'ancien suivi revienne.
  other.on('dialog', (d) => d.accept())
  await other.getByRole('button', { name: 'Effacer ma progression' }).click()
  await expect(known(other)).toHaveText('0')
  await expect(async () => { await page.reload(); await expect(known(page)).toHaveText('0', { timeout: 1500 }) }).toPass({ timeout: 15_000 })
  await other.getByRole('button', { name: 'Supprimer la copie en ligne' }).click()
  await expect(other.getByText('Copie en ligne supprimée')).toBeVisible()
})

test('signaler une erreur ouvre un ticket prérempli', async ({ page }) => {
  await page.goto('/fr/words/pona')
  const href = await page.getByRole('link', { name: 'Signaler une erreur' }).getAttribute('href')
  const url = new URL(href!)
  expect(url.pathname).toBe('/arthurkirsz/sona-sike/issues/new')
  expect(url.searchParams.get('title')).toBe('Erreur : pona')
  expect(url.searchParams.get('body')).toContain('/fr/words/pona')
})

test('404 : une adresse inconnue propose l’accueil', async ({ page }) => {
  const res = await page.goto('/fr/nope')
  expect(res!.status()).toBe(404)
  await expect(page.getByRole('link', { name: 'Retour à l’accueil' })).toBeVisible()
})

test('aucune page ne déborde en largeur', async ({ page }) => {
  for (const path of ['', '/lessons', '/lessons/pi', '/lessons/pi/practice', '/review', '/words', '/words/kijetesantakalu', '/read', '/read/ilo-pakala', '/write', '/me', '/about', '/practice']) for (const lang of ['fr', 'en']) {
    await page.goto(`/${lang}${path}`)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(over, `/${lang}${path}`).toBeLessThanOrEqual(0)
  }
})

test('hors ligne : une leçon jamais ouverte marche sans réseau', async ({ page, context }) => {
  test.slow()
  await page.goto('/fr')
  await expect.poll(() => page.evaluate(async () => {
    const name = (await caches.keys()).find((k) => k.startsWith('pages-'))
    const files = await caches.open('files-1')
    return (name ? (await (await caches.open(name)).keys()).length : 0) >= 59 && !!(await files.match('/kalama/wile.mp3'))
  }), { timeout: 60_000 }).toBe(true)
  await context.setOffline(true)
  await page.goto('/fr/lessons/kasi/practice')
  await expect(page.getByText('Nouveau mot')).toBeVisible()
  await expect(page.locator('.huge')).toHaveCSS('font-family', /sitelen/)
  await page.goto('/fr/lessons')
  await page.getByRole('link', { name: /Les gens/ }).click()
  await expect(page.getByRole('heading', { name: /Les gens/ })).toBeVisible()
})
