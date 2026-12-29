import { BlobPreconditionFailedError, del, get, put } from '@vercel/blob'
import { Conflict, handleSync, MAX_BODY, memoryStore, type SyncStore } from '../../../lib/sync-server'

const blobStore: SyncStore = {
  async read(path) {
    const r = await get(path, { access: 'private', useCache: false })
    if (!r || r.statusCode !== 200) return null
    return { text: await new Response(r.stream).text(), etag: r.blob.etag }
  },
  async write(path, text, etag) {
    try {
      await put(path, text, { access: 'private', addRandomSuffix: false, contentType: 'application/json', ...(etag ? { allowOverwrite: true, ifMatch: etag } : { allowOverwrite: false }) })
    } catch (e) {
      if (e instanceof BlobPreconditionFailedError || (!etag && e instanceof Error && /exist/i.test(e.message))) throw new Conflict()
      throw e
    }
  },
  remove: (path) => del(path),
}
// Hors de Vercel, rien n'est gardé après l'arrêt du serveur.
const store = process.env.VERCEL ? blobStore : memoryStore()

async function answer(request: Request): Promise<Response> {
  const headers = { 'Cache-Control': 'no-store' }
  try {
    const tooBig = Number(request.headers.get('content-length') ?? 0) > MAX_BODY
    const body = request.method === 'POST' && !tooBig ? await request.text() : ''
    if (tooBig) return Response.json({ error: 'size' }, { status: 413, headers })
    const r = await handleSync({ method: request.method, auth: request.headers.get('authorization'), body }, store)
    return Response.json(r.json, { status: r.status, headers })
  } catch (e) {
    console.error('sync', e instanceof Error ? `${e.name}: ${e.message}` : e)
    return Response.json({ error: 'server' }, { status: 500, headers })
  }
}
export { answer as POST, answer as DELETE }
