'use client'
import { getState } from './store'
import { spokenParts } from './text'

let current: HTMLAudioElement | null = null
let ctx: AudioContext | null = null
let playing: AudioBufferSourceNode[] = []
let turn = 0
const clips = new Map<string, Promise<AudioBuffer>>()

function stop() {
  turn++
  current?.pause()
  for (const p of playing) p.stop()
  playing = []
}

/** Joue l'enregistrement d'un mot. `force` : demandé par un clic, donc même si le son est coupé. */
export function say(word: string, force = false) {
  if (!force && !getState().settings.sound) return
  stop()
  current = new Audio(`/kalama/${word}.mp3`)
  // Le navigateur peut refuser un son sans geste préalable : ce n'est pas une erreur.
  current.play().catch(() => {})
}

function clip(word: string): Promise<AudioBuffer> {
  let made = clips.get(word)
  if (!made) {
    made = fetch(`/kalama/${word}.mp3`).then(async (r) => {
      if (!r.ok) throw new Error(word)
      return ctx!.decodeAudioData(await r.arrayBuffer())
    })
    made.catch(() => clips.delete(word))
    clips.set(word, made)
  }
  return made
}

/** Partie parlée d'un enregistrement, en secondes, et gain qui met tous les mots au même niveau. */
function voiced(b: AudioBuffer): [from: number, to: number, gain: number] {
  const d = b.getChannelData(0)
  let peak = 0
  for (const x of d) peak = Math.max(peak, Math.abs(x))
  const floor = peak * 0.03
  let from = 0
  let to = d.length - 1
  while (from < to && Math.abs(d[from]!) < floor) from++
  while (to > from && Math.abs(d[to]!) < floor) to--
  return [Math.max(0, from / b.sampleRate - 0.02), Math.min(b.duration, to / b.sampleRate + 0.05), peak ? 0.7 / peak : 1]
}

/** Dit une phrase en enchaînant les enregistrements de ses mots. */
export async function saySentence(tp: string, force = false) {
  if (!force && !getState().settings.sound) return
  const parts = spokenParts(tp)
  if (!parts) return
  stop()
  const mine = turn
  try {
    ctx ??= new AudioContext()
    if (ctx.state !== 'running') void ctx.resume().catch(() => {})
    const buffers = await Promise.all(parts.map((p) => clip(p.word)))
    // Un autre son a été demandé pendant le chargement.
    if (mine !== turn) return
    let at = ctx.currentTime + 0.05
    buffers.forEach((buffer, i) => {
      const [from, to, level] = voiced(buffer)
      const gain = ctx!.createGain()
      gain.gain.value = level
      const node = ctx!.createBufferSource()
      node.buffer = buffer
      node.connect(gain).connect(ctx!.destination)
      node.start(at, from, to - from)
      playing.push(node)
      at += to - from + (parts[i]!.pause ? 0.35 : 0.03)
    })
  } catch {
    // Hors ligne sans enregistrement : la phrase reste lisible à l'écran.
  }
}
