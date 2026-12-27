// Récupère les mots, définitions et enregistrements de sona Linku (CC BY-SA 4.0).
// Usage : pnpm sync:linku            (données seulement)
//         pnpm sync:linku --audio    (données et fichiers audio)
import { mkdir, writeFile } from 'node:fs/promises'

const API = 'https://api.linku.la/v2'
const KEEP = ['core', 'common', 'uncommon']
// Absent de la police nasin-nanpa 4.0.2.
const NO_GLYPH = ['nimisin']
const VOICE = 'kala Asi'
const get = async (path) => {
  const res = await fetch(API + path)
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`)
  return res.json()
}

const languages = await get('/languages')
const base = await get('/words?lang=en')
const kept = Object.values(base)
  .filter((w) => KEEP.includes(w.usage_category) && !w.deprecated && w.representations?.ucsur && !NO_GLYPH.includes(w.id))
  .sort((a, b) => a.id.localeCompare(b.id, 'en'))

const words = kept.map((w) => ({
  id: w.id,
  book: w.book,
  usage: w.usage_category,
  ucsur: w.representations.ucsur.replace('U+', ''),
  origin: w.source_language || null,
  creators: w.author ?? [],
  see: (w.see_also ?? []).filter((id) => kept.some((k) => k.id === id)),
  audio: Boolean(w.audio?.some((a) => a.author === VOICE)),
}))

const definitions = {}
const notes = {}
const ids = Object.keys(languages).filter((l) => l !== 'tok').sort()
for (const lang of ids) {
  const data = lang === 'en' ? base : await get(`/words?lang=${lang}`)
  const defs = {}
  for (const w of kept) {
    const t = data[w.id]?.translations
    // L'API renvoie l'anglais quand une traduction manque : on ne garde que le vrai.
    if (t?.definition && (lang === 'en' || t.definition !== base[w.id].translations.definition)) {
      defs[w.id] = t.definition
    }
    if ((lang === 'en' || lang === 'fr') && t) {
      ;(notes[lang] ??= {})[w.id] = { etymology: t.etymology || '', commentary: t.commentary || '' }
    }
  }
  const coverage = Object.keys(defs).length / kept.length
  if (coverage < 0.8) continue
  definitions[lang] = {
    name: languages[lang].name.endonym,
    locale: languages[lang].locale,
    dir: languages[lang].direction,
    defs,
  }
}

await mkdir('data', { recursive: true })
const save = (name, value) => writeFile(`data/${name}.json`, JSON.stringify(value, null, 1) + '\n')
await save('words', words)
await save('definitions', definitions)
await save('notes', notes)
console.log(`${words.length} mots, ${Object.keys(definitions).length} langues : ${Object.keys(definitions).join(' ')}`)

if (process.argv.includes('--audio')) {
  await mkdir('public/kalama', { recursive: true })
  for (const w of kept) {
    const link = w.audio?.find((a) => a.author === VOICE)?.link
    if (!link) continue
    const res = await fetch(link)
    if (!res.ok) throw new Error(`audio ${w.id}: HTTP ${res.status}`)
    await writeFile(`public/kalama/${w.id}.mp3`, Buffer.from(await res.arrayBuffer()))
  }
  await writeFile('public/kalama/index.json', JSON.stringify(kept.map((w) => w.id)) + '\n')
  console.log('audio à jour')
}
