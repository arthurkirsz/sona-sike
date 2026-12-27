'use client'
import { getState } from './store'

let current: HTMLAudioElement | null = null
/** Joue l'enregistrement d'un mot. `force` : demandé par un clic, donc même si le son est coupé. */
export function say(word: string, force = false) {
  if (!force && !getState().settings.sound) return
  current?.pause()
  current = new Audio(`/kalama/${word}.mp3`)
  // Le navigateur peut refuser un son sans geste préalable : ce n'est pas une erreur.
  current.play().catch(() => {})
}
