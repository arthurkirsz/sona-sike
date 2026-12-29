import { createHash } from 'node:crypto'
import { merge, parseState, shared, type State } from './state'

/**
 * Synchro par code, sans compte. Un code = un document, rangé sous l'empreinte du code :
 * le serveur ne garde jamais le code lui-même. Chaque envoi est fusionné avec le document, réécrit
 * seulement s'il n'a pas changé entre-temps (ETag), puis renvoyé à l'appareil.
 */
export type SyncStore = {
  read(path: string): Promise<{ text: string; etag: string } | null>
  /** Lève Conflict si le document a changé depuis la lecture, ou existe déjà quand etag vaut null. */
  write(path: string, text: string, etag: string | null): Promise<void>
  remove(path: string): Promise<void>
}
export class Conflict extends Error {}

const CODE = /^Bearer ([a-z2-7]{26})$/
export const MAX_BODY = 1_000_000
const TRIES = 4
type Reply = { status: number; json: Record<string, unknown> }

export async function handleSync(req: { method: string; auth: string | null; body: string }, store: SyncStore): Promise<Reply> {
  const code = CODE.exec(req.auth ?? '')?.[1]
  if (!code) return { status: 401, json: { error: 'code' } }
  const path = `sync/${createHash('sha256').update(code).digest('hex')}.json`
  if (req.method === 'DELETE') {
    await store.remove(path)
    return { status: 200, json: {} }
  }
  if (req.body.length > MAX_BODY) return { status: 413, json: { error: 'size' } }
  let sent: State
  let create: boolean
  try {
    const raw = JSON.parse(req.body) as { state?: unknown; create?: unknown }
    sent = parseState(raw.state)
    create = raw.create === true
  } catch {
    return { status: 400, json: { error: 'format' } }
  }
  for (let i = 0; i < TRIES; i++) {
    const doc = await store.read(path)
    // Un code mal tapé ne doit pas ouvrir un espace vide, ni un document supprimé renaître.
    if (!doc && !create) return { status: 404, json: { error: 'unknown' } }
    const text = shared(doc ? merge(parseState(JSON.parse(doc.text)), sent) : sent)
    if (text !== doc?.text) {
      try {
        await store.write(path, text, doc?.etag ?? null)
      } catch (e) {
        if (e instanceof Conflict) continue
        throw e
      }
    }
    return { status: 200, json: { state: JSON.parse(text) } }
  }
  return { status: 503, json: { error: 'busy' } }
}

/** En mémoire, pour le développement et les tests. */
export function memoryStore(): SyncStore {
  const docs = new Map<string, { text: string; etag: string }>()
  let n = 0
  return {
    read: async (path) => docs.get(path) ?? null,
    write: async (path, text, etag) => {
      if ((docs.get(path)?.etag ?? null) !== etag) throw new Conflict()
      docs.set(path, { text, etag: String(++n) })
    },
    remove: async (path) => void docs.delete(path),
  }
}
