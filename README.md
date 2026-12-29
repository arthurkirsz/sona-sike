# sona sike

**Learn toki pona, the language of 129 common words.** Short lessons, spaced repetition, a dictionary and stories. Free, no account, works offline.

**[sona-sike.vercel.app](https://sona-sike.vercel.app)** · interface in English and French

![All the toki pona signs on one page](public/og-en.png)

*sona sike* means "knowledge in a circle": what you learn, and what comes back.

## What it does

- **22 lessons** that teach every common word and the whole core grammar. A sentence never uses a word you haven't met, and a test enforces it.
- **Training at any time**: learn five new words on the spot, review what is due, or train ahead without disturbing the schedule.
- **Spaced repetition** with [FSRS-7](https://github.com/open-spaced-repetition/ts-fsrs). Each word starts as toki pona to meaning, then opens the reverse card, then its sitelen pona sign.
- **Listening**: hear any sentence word by word, take dictation, and review words by ear.
- **Free sentence practice** once the day's reviews are done. If you already know a lesson, skip it and its words go straight to review.
- **A wall of signs** that darken as your memory of them grows.
- **A dictionary** of 138 words with recordings, sentences and definitions in 35 languages, from [Linku](https://linku.la).
- **Six original stories** you can read word by word, in Latin letters or sitelen pona.
- **Your name in toki pona**, written in a cartouche you can download.
- **Backup and sync with a single code**, no account. Progress stays in your browser unless you create one.

## Run it

Node 24 or later, and pnpm.

```bash
pnpm install
pnpm dev
```

| Command | What it does |
| --- | --- |
| `pnpm test` | Unit tests: scheduling, storage, exercises, names, and the content itself |
| `pnpm e2e` | Browser tests, including a full lesson and offline use (after `pnpm build`). Uses your installed Chrome |
| `pnpm sync:linku` | Refreshes the words and definitions from Linku (`--audio` for the recordings) |

## Where things are

- `content/`: lessons, stories, short glosses and glyph hints
- `lib/`: spaced repetition, storage, exercises, name adaptation, sitelen pona conversion
- `app/api/sync/`: the only server code. It merges progress in a private Vercel Blob store, or in memory when run locally
- `data/`: generated from Linku, not edited by hand
- `public/sw.js`: offline support. New lesson or story ids must be added there, and a test checks it

## Contribute

Corrections from toki pona speakers are especially welcome: every lesson, word and story has a "Report a mistake" link, or [open an issue](https://github.com/arthurkirsz/sona-sike/issues). To add an interface language, add its code to `lib/langs.ts` and follow the TypeScript errors, which point at most missing translations. A few places still choose between two languages (`grep -rn "=== 'fr'"` lists them, including the glosses table). Open an issue first and we'll sort it out together.

## Licences

Code: [MIT](LICENSE). Lessons, definitions and recordings: CC BY-SA 4.0. Details in [LICENSE-CONTENT.md](LICENSE-CONTENT.md).

---

**En français :** sona sike apprend le toki pona avec des leçons courtes, des révisions espacées, un dictionnaire et des histoires. Gratuit, sans compte, hors ligne : [sona-sike.vercel.app/fr](https://sona-sike.vercel.app/fr).

toki pona li pona tawa sina la, o kama!
