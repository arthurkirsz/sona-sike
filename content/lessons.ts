import type { L } from '../lib/langs'

export type Sentence = {
  tp: string
  fr: string
  en: string
  /** Autres formulations acceptées quand on reconstruit la phrase. */
  alts?: string[]
  /** Faux si trop d'ordres sont valables pour demander de la reconstruire. */
  build?: false
  note?: L
}
export type Note = { title: L; body: L; examples: { tp: string; fr: string; en: string }[] }
export type Lesson = { id: string; title: L; words: string[]; notes: Note[]; sentences: Sentence[] }

const s = (tp: string, fr: string, en: string, more: Omit<Sentence, 'tp' | 'fr' | 'en'> = {}): Sentence => ({ tp, fr, en, ...more })
const ex = (tp: string, fr: string, en: string) => ({ tp, fr, en })

export const lessons: Lesson[] = [
  {
    id: 'mi-en-sina',
    title: { fr: 'Moi et toi', en: 'Me and you' },
    words: ['mi', 'sina', 'pona', 'moku', 'suli', 'lili'],
    notes: [
      {
        title: { fr: 'Pas de verbe « être »', en: 'There is no verb “to be”' },
        body: {
          fr: 'Après mi (je) ou sina (tu), on pose directement ce qu’on veut dire. Aucun mot à conjuguer, aucun article.',
          en: 'After mi (I) or sina (you), just say the rest. Nothing to conjugate, no articles.',
        },
        examples: [ex('mi pona', 'je vais bien', 'I’m good'), ex('sina suli', 'tu es de grande taille', 'you are big')],
      },
      {
        title: { fr: 'Un mot, une idée large', en: 'One word, one broad idea' },
        body: {
          fr: 'moku, c’est manger, boire et la nourriture. pona, c’est bon, simple, agréable, réparer. Il n’y a ni pluriel, ni genre, ni temps : le contexte fait le travail. Une traduction n’est donc jamais la seule possible.',
          en: 'moku means eat, drink and food. pona means good, simple, pleasant, to fix. There is no plural, gender or tense: context does that work. So a translation is never the only one possible.',
        },
        examples: [ex('mi moku', 'je mange, j’ai mangé, nous buvons…', 'I eat, I ate, we’re drinking…')],
      },
    ],
    sentences: [
      s('mi pona', 'Je vais bien.', 'I’m good.'),
      s('sina pona', 'Tu es quelqu’un de bien.', 'You are a good person.'),
      s('mi moku', 'Je mange.', 'I’m eating.'),
      s('sina moku', 'Tu manges.', 'You’re eating.'),
      s('sina suli', 'Tu es de grande taille.', 'You are big.'),
      s('mi lili', 'Je suis de petite taille.', 'I am small.'),
      s('sina lili', 'Tu es de petite taille.', 'You are small.'),
    ],
  },
  {
    id: 'li',
    title: { fr: 'Les autres', en: 'Everyone else' },
    words: ['ona', 'li', 'jan', 'ni', 'lape', 'ike'],
    notes: [
      {
        title: { fr: 'li sépare le sujet du reste', en: 'li separates the subject from the rest' },
        body: {
          fr: 'Dès que le sujet n’est pas mi ou sina tout seul, on place li juste après lui. li ne se traduit pas : il annonce ce que le sujet fait ou est.',
          en: 'Whenever the subject is anything other than mi or sina alone, put li right after it. li has no translation: it announces what the subject does or is.',
        },
        examples: [ex('ona li pona', 'c’est bien', 'it is good'), ex('jan li moku', 'quelqu’un mange', 'someone is eating')],
      },
      {
        title: { fr: 'Deux actions, deux li', en: 'Two actions, two li' },
        body: {
          fr: 'Pour ajouter une deuxième action au même sujet, on répète li.',
          en: 'To give the same subject a second action, repeat li.',
        },
        examples: [ex('jan li moku li lape', 'quelqu’un mange et dort', 'someone eats and sleeps')],
      },
    ],
    sentences: [
      s('ona li pona', 'C’est bien.', 'It is good.'),
      s('jan li moku', 'Quelqu’un mange.', 'Someone is eating.'),
      s('jan li lape', 'Quelqu’un dort.', 'Someone is sleeping.'),
      s('mi lape', 'Je dors.', 'I’m sleeping.'),
      s('ona li suli', 'C’est grand.', 'It is big.'),
      s('ni li ike', 'Ça, c’est mauvais.', 'This is bad.'),
      s('ni li moku', 'Ceci est de la nourriture.', 'This is food.'),
      s('ona li moku li lape', 'Elle mange et elle dort.', 'She eats and sleeps.', { alts: ['ona li lape li moku'] }),
    ],
  },
  {
    id: 'e',
    title: { fr: 'Agir sur les choses', en: 'Doing things to things' },
    words: ['e', 'lukin', 'jo', 'kili', 'telo', 'soweli'],
    notes: [
      {
        title: { fr: 'e montre l’objet', en: 'e points at the object' },
        body: {
          fr: 'Ce qui reçoit l’action vient après e. L’ordre est toujours le même : sujet, li, action, e, objet.',
          en: 'Whatever receives the action comes after e. The order never changes: subject, li, action, e, object.',
        },
        examples: [ex('jan li moku e kili', 'quelqu’un mange un fruit', 'someone is eating a fruit')],
      },
      {
        title: { fr: 'Plusieurs objets', en: 'Several objects' },
        body: { fr: 'On répète e devant chaque objet.', en: 'Repeat e before each object.' },
        examples: [ex('mi jo e kili e telo', 'j’ai un fruit et de l’eau', 'I have a fruit and some water')],
      },
    ],
    sentences: [
      s('mi moku e kili', 'Je mange un fruit.', 'I’m eating a fruit.'),
      s('sina lukin e mi', 'Tu me regardes.', 'You’re looking at me.'),
      s('ona li moku e telo', 'Elle boit de l’eau.', 'She is drinking water.'),
      s('mi jo e soweli', 'J’ai un animal.', 'I have an animal.'),
      s('mi lukin e soweli', 'Je vois un animal.', 'I see an animal.'),
      s('soweli li lukin e sina', 'L’animal te regarde.', 'The animal is looking at you.'),
      s('sina lukin e ni', 'Tu regardes ça.', 'You’re looking at this.'),
      s('jan li jo e kili e telo', 'Quelqu’un a un fruit et de l’eau.', 'Someone has a fruit and some water.', { alts: ['jan li jo e telo e kili'] }),
    ],
  },
  {
    id: 'tomo-mi',
    title: { fr: 'Préciser', en: 'Adding detail' },
    words: ['tomo', 'waso', 'kala', 'mute', 'sin', 'ma'],
    notes: [
      {
        title: { fr: 'Le mot principal d’abord', en: 'Main word first' },
        body: {
          fr: 'Un mot placé après un autre le précise. Cela sert aussi pour la possession : tomo mi, « maison moi », c’est ma maison.',
          en: 'A word placed after another one describes it. That also covers possession: tomo mi, “house me”, is my house.',
        },
        examples: [ex('waso lili', 'petit oiseau', 'small bird'), ex('tomo mi', 'ma maison', 'my house'), ex('kala ni', 'ce poisson', 'this fish')],
      },
      {
        title: { fr: 'Des expressions à connaître', en: 'Phrases worth knowing' },
        body: {
          fr: 'mute après un pronom montre qu’on est plusieurs. Et un ami, c’est une « personne bonne ».',
          en: 'mute after a pronoun shows there are several of you. And a friend is a “good person”.',
        },
        examples: [ex('mi mute', 'nous', 'we'), ex('ona mute', 'ils, elles', 'they'), ex('jan pona', 'ami, amie', 'friend')],
      },
    ],
    sentences: [
      s('tomo mi li suli', 'Ma maison est grande.', 'My house is big.'),
      s('mi lukin e waso lili', 'Je vois un petit oiseau.', 'I see a small bird.'),
      s('jan pona mi li lape', 'Mon ami dort.', 'My friend is sleeping.'),
      s('soweli mute li moku', 'Beaucoup d’animaux mangent.', 'Many animals are eating.'),
      s('mi mute li moku', 'Nous mangeons.', 'We are eating.', {
        note: { fr: 'mi n’est plus seul : li revient.', en: 'mi is no longer alone, so li comes back.' },
      }),
      s('kala ni li suli', 'Ce poisson est gros.', 'This fish is big.'),
      s('ona mute li moku e kala', 'Ils mangent du poisson.', 'They are eating fish.'),
      s('sina jo e tomo sin', 'Tu as une nouvelle maison.', 'You have a new house.'),
      s('ma ni li pona', 'Cet endroit est agréable.', 'This place is nice.'),
    ],
  },
  {
    id: 'seme',
    title: { fr: 'Dire non, demander', en: 'Saying no, asking' },
    words: ['ala', 'seme', 'wile', 'sona', 'toki', 'pali'],
    notes: [
      {
        title: { fr: 'ala juste après le mot nié', en: 'ala right after what you deny' },
        body: { fr: 'ala nie le mot qui le précède.', en: 'ala negates the word before it.' },
        examples: [ex('mi sona ala', 'je ne sais pas', 'I don’t know'), ex('jan ala', 'personne', 'nobody')],
      },
      {
        title: { fr: 'Oui ou non : verbe ala verbe', en: 'Yes or no: verb ala verb' },
        body: {
          fr: 'On demande littéralement « manges pas manges ? ». Pour dire oui, on répète le verbe. Pour dire non, on répond ala, ou le verbe suivi de ala.',
          en: 'You literally ask “eat not eat?”. To say yes, repeat the verb. To say no, answer ala, or the verb followed by ala.',
        },
        examples: [ex('sina moku ala moku?', 'est-ce que tu manges ?', 'are you eating?'), ex('moku', 'oui', 'yes'), ex('moku ala', 'non', 'no')],
      },
      {
        title: { fr: 'seme prend la place de la réponse', en: 'seme sits where the answer goes' },
        body: {
          fr: 'L’ordre de la phrase ne change pas : on met seme là où irait l’information qui manque.',
          en: 'Word order doesn’t change: put seme where the missing information would go.',
        },
        examples: [ex('sina moku e seme?', 'que manges-tu ?', 'what are you eating?'), ex('jan seme li lape?', 'qui dort ?', 'who is sleeping?')],
      },
    ],
    sentences: [
      s('mi sona ala', 'Je ne sais pas.', 'I don’t know.'),
      s('ona li pali ala', 'Il ne travaille pas.', 'He isn’t working.'),
      s('mi wile lape', 'Je veux dormir.', 'I want to sleep.'),
      s('sina moku ala moku?', 'Est-ce que tu manges ?', 'Are you eating?'),
      s('ni li seme?', 'Qu’est-ce que c’est ?', 'What is this?'),
      s('sina wile moku e seme?', 'Que veux-tu manger ?', 'What do you want to eat?', { alts: ['sina wile e moku seme'] }),
      s('sina toki e seme?', 'Que dis-tu ?', 'What are you saying?'),
      s('jan seme li lape?', 'Qui dort ?', 'Who is sleeping?'),
      s('jan ala li pali', 'Personne ne travaille.', 'Nobody is working.'),
      s('sina sona ala sona e toki pona?', 'Connais-tu le toki pona ?', 'Do you know toki pona?'),
    ],
  },
  {
    id: 'lon-tawa-tan',
    title: { fr: 'Où, vers, depuis', en: 'At, to, from' },
    words: ['lon', 'tawa', 'tan', 'kepeken', 'sama', 'ilo'],
    notes: [
      {
        title: { fr: 'Cinq prépositions, c’est tout', en: 'Five prepositions, that’s all' },
        body: {
          fr: 'lon (à, dans), tawa (vers, pour), tan (depuis, à cause de), kepeken (avec un outil) et sama (comme). Elles se placent en fin de phrase, sans e. Elles peuvent aussi servir de verbe principal.',
          en: 'lon (at, in), tawa (to, for), tan (from, because of), kepeken (using) and sama (like). They go at the end of the sentence, without e. They can also be the main verb.',
        },
        examples: [ex('mi moku lon tomo', 'je mange à la maison', 'I eat at home'), ex('mi tawa tomo', 'je vais à la maison', 'I’m going home')],
      },
      {
        title: { fr: 'Dire qu’on aime quelque chose', en: 'Saying you like something' },
        body: { fr: 'On dit que la chose est bonne « pour moi ».', en: 'You say the thing is good “to me”.' },
        examples: [ex('kili li pona tawa mi', 'j’aime les fruits', 'I like fruit')],
      },
    ],
    sentences: [
      s('mi lon tomo', 'Je suis à la maison.', 'I’m at home.'),
      s('mi tawa ma suli', 'Je vais dans un grand pays.', 'I’m going to a big country.'),
      s('mi tan ma lili', 'Je viens d’un petit pays.', 'I’m from a small country.'),
      s('ona li pali kepeken ilo', 'Elle travaille avec un outil.', 'She is working with a tool.'),
      s('mi toki tawa sina', 'Je te parle.', 'I’m talking to you.'),
      s('ona li sama mi', 'Il est comme moi.', 'He is like me.'),
      s('ni li pona tawa mi', 'Ça me plaît.', 'I like this.'),
      s('waso li lon tomo mi', 'Il y a un oiseau chez moi.', 'There is a bird in my house.'),
      s('sina tawa seme?', 'Où vas-tu ?', 'Where are you going?', { alts: ['sina tawa ma seme'] }),
      s('mi toki kepeken toki pona', 'Je parle en toki pona.', 'I’m speaking in toki pona.', { alts: ['mi toki pona'] }),
    ],
  },
  {
    id: 'kama-sona',
    title: { fr: 'Pouvoir, commencer, apprendre', en: 'Can, begin, learn' },
    words: ['kama', 'ken', 'awen', 'open', 'pini', 'alasa'],
    notes: [
      {
        title: { fr: 'Un verbe devant un autre', en: 'One verb before another' },
        body: {
          fr: 'wile, ken, kama, awen et sona (« savoir faire ») se placent devant un autre verbe pour le nuancer, sans particule entre les deux. Beaucoup de gens emploient aussi open et alasa (« essayer de ») ainsi.',
          en: 'wile, ken, kama, awen and sona (“know how to”) can stand before another verb to colour it, with no particle in between. Many people also use open and alasa (“try to”) this way.',
        },
        examples: [ex('mi ken toki', 'je peux parler', 'I can speak'), ex('ona li awen lape', 'il dort encore', 'he is still sleeping')],
      },
      {
        title: { fr: 'kama sona : apprendre', en: 'kama sona: to learn' },
        body: {
          fr: 'kama devant un état veut dire « le devenir ». kama sona, c’est arriver au savoir : apprendre. Pour nier, ala suit le premier verbe.',
          en: 'kama before a state means “to become”. kama sona is arriving at knowledge: learning. To negate, ala follows the first verb.',
        },
        examples: [ex('mi kama sona', 'j’apprends', 'I’m learning'), ex('mi ken ala lukin', 'je ne peux pas voir', 'I can’t see')],
      },
    ],
    sentences: [
      s('mi ken toki', 'Je peux parler.', 'I can speak.'),
      s('mi wile kama sona', 'Je veux apprendre.', 'I want to learn.'),
      s('mi kama sona e toki pona', 'J’apprends le toki pona.', 'I’m learning toki pona.'),
      s('ona li awen lape', 'Il dort encore.', 'He is still sleeping.'),
      s('mi ken ala lukin', 'Je ne peux pas voir.', 'I can’t see.'),
      s('jan li open pali', 'Quelqu’un commence à travailler.', 'Someone is starting to work.'),
      s('pali mi li pini', 'Mon travail est terminé.', 'My work is finished.'),
      s('ona li kama tawa tomo mi', 'Elle vient chez moi.', 'She is coming to my house.'),
      s('soweli li alasa e waso', 'L’animal chasse un oiseau.', 'The animal is hunting a bird.'),
      s('sina ken ala ken kama?', 'Peux-tu venir ?', 'Can you come?'),
    ],
  },
  {
    id: 'o-kute',
    title: { fr: 'Demander, souhaiter, aimer', en: 'Ask, wish, love' },
    words: ['o', 'a', 'kute', 'pana', 'olin', 'lawa'],
    notes: [
      {
        title: { fr: 'o donne un ordre ou forme un souhait', en: 'o gives a command or makes a wish' },
        body: {
          fr: 'Placé en tête, o demande de faire quelque chose. Après un sujet, il remplace li et prend le sens de « devoir ».',
          en: 'At the start, o asks someone to do something. After a subject, it replaces li and means “should”.',
        },
        examples: [ex('o kute!', 'écoute !', 'listen!'), ex('mi o pali', 'je devrais travailler', 'I should work'), ex('o tawa pona!', 'bon voyage !', 'safe travels!')],
      },
      {
        title: { fr: 'Appeler quelqu’un', en: 'Calling someone' },
        body: {
          fr: 'Le nom, puis o. Un nom propre s’adapte aux sons du toki pona et suit un mot qui dit ce que c’est : jan Ali, « la personne Ali ».',
          en: 'The name, then o. A proper name is adapted to toki pona sounds and follows a word saying what it is: jan Ali, “the person Ali”.',
        },
        examples: [ex('jan Ali o, toki!', 'bonjour Ali !', 'hello, Ali!')],
      },
      {
        title: { fr: 'a ajoute de l’émotion', en: 'a adds emotion' },
        body: { fr: 'En fin de phrase, a renforce ce qu’on vient de dire. Répété, c’est un rire.', en: 'At the end of a sentence, a intensifies it. Repeated, it is laughter.' },
        examples: [ex('pona a!', 'c’est vraiment bien !', 'so good!'), ex('a a a!', 'ha ha ha !', 'ha ha ha!')],
      },
    ],
    sentences: [
      s('o kute e mi!', 'Écoute-moi !', 'Listen to me!'),
      s('o toki ala!', 'Ne parle pas !', 'Don’t speak!'),
      s('mi olin e sina', 'Je t’aime.', 'I love you.'),
      s('pona a!', 'C’est vraiment bien !', 'So good!'),
      s('mi o pali', 'Je devrais travailler.', 'I should work.'),
      s('o tawa pona!', 'Bon voyage !', 'Safe travels!'),
      s('jan lawa li toki', 'Le chef parle.', 'The leader is speaking.'),
      s('mi kute e toki sina', 'J’écoute ce que tu dis.', 'I’m listening to what you say.'),
      s('o pana e telo tawa mi', 'Donne-moi de l’eau.', 'Give me some water.'),
      s('jan Ali o, sina pona!', 'Ali, tu es quelqu’un de bien !', 'Ali, you are great!'),
    ],
  },
  {
    id: 'pi',
    title: { fr: 'Regrouper avec pi', en: 'Grouping with pi' },
    words: ['pi', 'en', 'nimi', 'lipu', 'sitelen', 'kulupu'],
    notes: [
      {
        title: { fr: 'pi rassemble les mots qui le suivent', en: 'pi bundles the words after it' },
        body: {
          fr: 'Sans pi, chaque mot précise tout ce qui le précède. Avec pi, les mots suivants forment d’abord un bloc. Il faut donc au moins deux mots après pi.',
          en: 'Without pi, each word describes everything before it. With pi, the following words form a unit first. So pi needs at least two words after it.',
        },
        examples: [
          ex('jan pona mute', 'beaucoup d’amis', 'many friends'),
          ex('jan pi pona mute', 'une personne très bonne', 'a very good person'),
          ex('tomo pi jan lawa', 'la maison du chef', 'the leader’s house'),
        ],
      },
      {
        title: { fr: 'en relie les sujets', en: 'en joins subjects' },
        body: {
          fr: 'en veut dire « et », mais seulement entre des sujets. Pour les actions on répète li, pour les objets on répète e.',
          en: 'en means “and”, but only between subjects. For actions repeat li, for objects repeat e.',
        },
        examples: [ex('mi en sina li moku', 'toi et moi mangeons', 'you and I are eating')],
      },
    ],
    sentences: [
      s('nimi sina li seme?', 'Comment t’appelles-tu ?', 'What is your name?'),
      s('mi en sina li pali', 'Toi et moi, nous travaillons.', 'You and I are working.', { alts: ['sina en mi li pali'] }),
      s('ona li sitelen e waso', 'Elle dessine un oiseau.', 'She is drawing a bird.'),
      s('sitelen sina li pona tawa mi', 'J’aime ton dessin.', 'I like your drawing.'),
      s('ni li tomo pi jan lawa', 'C’est la maison du chef.', 'This is the leader’s house.'),
      s('mi jan pi toki pona', 'Je suis une personne qui parle toki pona.', 'I’m a toki pona speaker.'),
      s('mi lukin e lipu pi toki pona', 'Je lis un livre de toki pona.', 'I’m reading a toki pona book.'),
      s('jan pi sona mute li toki', 'Une personne très savante parle.', 'A very knowledgeable person is speaking.'),
      s('kulupu pi jan pona mi li lon ni', 'Mon groupe d’amis est ici.', 'My group of friends is here.'),
    ],
  },
  {
    id: 'la',
    title: { fr: 'Quand et si', en: 'When and if' },
    words: ['la', 'tenpo', 'suno', 'mun', 'pimeja', 'ante'],
    notes: [
      {
        title: { fr: 'la pose le décor', en: 'la sets the scene' },
        body: {
          fr: 'Ce qui vient avant la donne le contexte : quand, si, selon qui. La phrase normale vient ensuite.',
          en: 'Whatever comes before la gives the context: when, if, according to whom. The ordinary sentence follows.',
        },
        examples: [
          ex('sina toki la mi kute', 'quand tu parles, j’écoute', 'when you speak, I listen'),
          ex('ken la ona li lape', 'peut-être qu’il dort', 'maybe he is asleep'),
          ex('mi la ni li pona', 'à mon avis, c’est bien', 'in my opinion, this is good'),
        ],
      },
      {
        title: { fr: 'Situer dans le temps', en: 'Placing things in time' },
        body: {
          fr: 'Les verbes n’ont pas de temps. Si c’est utile, on le dit avec tenpo et la.',
          en: 'Verbs have no tense. When it matters, say so with tenpo and la.',
        },
        examples: [
          ex('tenpo ni la', 'maintenant', 'now'),
          ex('tenpo pini la', 'avant, dans le passé', 'before, in the past'),
          ex('tenpo kama la', 'plus tard, dans le futur', 'later, in the future'),
          ex('tenpo suno', 'jour', 'day'),
          ex('tenpo pimeja', 'nuit', 'night'),
        ],
      },
    ],
    sentences: [
      s('tenpo ni la mi moku', 'En ce moment, je mange.', 'Right now, I’m eating.'),
      s('tenpo suno la mi pali', 'Le jour, je travaille.', 'During the day, I work.'),
      s('sina toki la mi kute', 'Quand tu parles, j’écoute.', 'When you speak, I listen.'),
      s('ken la ona li lape', 'Peut-être qu’il dort.', 'Maybe he is sleeping.'),
      s('mi la ni li pona', 'À mon avis, c’est bien.', 'In my opinion, this is good.'),
      s('tenpo suno ni li pona', 'Cette journée est agréable.', 'This day is nice.'),
      s('tenpo seme la sina kama?', 'Quand viens-tu ?', 'When are you coming?'),
      s('tenpo pimeja la mun li lon', 'La nuit, la lune est là.', 'At night, the moon is there.'),
      s('tenpo pini la mi sona ala e ni', 'Avant, je ne savais pas cela.', 'Before, I didn’t know this.'),
      s('tenpo kama la mi tawa ma ante', 'Plus tard, j’irai dans un autre pays.', 'Later, I will go to another country.'),
    ],
  },
  {
    id: 'taso-anu',
    title: { fr: 'Mais, ou, aussi', en: 'But, or, also' },
    words: ['taso', 'anu', 'kin', 'ale', 'ijo', 'musi'],
    notes: [
      {
        title: { fr: 'taso a deux places', en: 'taso has two positions' },
        body: {
          fr: 'En tête de phrase, taso veut dire « mais ». Après un mot, il veut dire « seulement ».',
          en: 'At the start of a sentence, taso means “but”. After a word, it means “only”.',
        },
        examples: [ex('taso mi wile lape', 'mais je veux dormir', 'but I want to sleep'), ex('mi taso', 'moi seulement', 'only me')],
      },
      {
        title: { fr: 'anu seme pour poser une question', en: 'anu seme to ask a question' },
        body: {
          fr: 'anu relie deux possibilités. Ajouter anu seme (« ou quoi ») à la fin d’une phrase en fait une question.',
          en: 'anu joins two options. Adding anu seme (“or what”) to the end of a sentence turns it into a question.',
        },
        examples: [ex('sina kama anu seme?', 'tu viens ou pas ?', 'are you coming or not?')],
      },
    ],
    sentences: [
      s('jan ale li pona', 'Tout le monde est bon.', 'Everyone is good.'),
      s('ijo ni li musi', 'Ce truc est amusant.', 'This thing is fun.'),
      s('mi wile e ijo sin', 'Je veux quelque chose de nouveau.', 'I want something new.'),
      s('mi taso li lon tomo', 'Il n’y a que moi à la maison.', 'Only I am at home.'),
      s('sina kin li ken kama', 'Toi aussi, tu peux venir.', 'You can come too.'),
      s('sina wile moku anu seme?', 'Tu veux manger ou pas ?', 'Do you want to eat or not?'),
      s('tenpo ale la mi musi', 'Je m’amuse tout le temps.', 'I’m always having fun.'),
      s('sina wile e kili anu kala?', 'Tu veux un fruit ou du poisson ?', 'Do you want fruit or fish?', { alts: ['sina wile e kala anu kili'] }),
      s('mi wile moku, taso mi jo ala e moku', 'Je veux manger, mais je n’ai pas de nourriture.', 'I want to eat, but I have no food.'),
    ],
  },
  {
    id: 'pilin',
    title: { fr: 'Le corps et les émotions', en: 'Body and feelings' },
    words: ['pilin', 'sijelo', 'luka', 'noka', 'uta', 'wawa'],
    notes: [
      {
        title: { fr: 'Dire comment on se sent', en: 'Saying how you feel' },
        body: {
          fr: 'pilin suivi d’un mot décrit une sensation ou une humeur. pilin ike, c’est aller mal ou avoir mal.',
          en: 'pilin followed by a word describes a sensation or a mood. pilin ike is feeling bad or being in pain.',
        },
        examples: [ex('mi pilin pona', 'je me sens bien', 'I feel good'), ex('noka mi li pilin ike', 'j’ai mal à la jambe', 'my leg hurts')],
      },
      {
        title: { fr: '« Je pense que… » avec e ni', en: '“I think that…” with e ni' },
        body: {
          fr: 'Le toki pona n’emboîte pas une phrase dans une autre. On annonce avec e ni, puis on fait une seconde phrase complète.',
          en: 'Toki pona doesn’t put one sentence inside another. Announce it with e ni, then say a second full sentence.',
        },
        examples: [ex('mi pilin e ni: sina pona', 'je pense que tu es quelqu’un de bien', 'I think that you are a good person'), ex('mi wile e ni: sina kama', 'je veux que tu viennes', 'I want you to come')],
      },
    ],
    sentences: [
      s('mi pilin pona', 'Je me sens bien.', 'I feel good.'),
      s('sina pilin seme?', 'Comment te sens-tu ?', 'How do you feel?'),
      s('luka mi li lili', 'Mes mains sont petites.', 'My hands are small.'),
      s('noka mi li pilin ike', 'J’ai mal à la jambe.', 'My leg hurts.'),
      s('sijelo ona li wawa', 'Son corps est robuste.', 'Her body is strong.'),
      s('o open e uta sina', 'Ouvre la bouche.', 'Open your mouth.', { alts: ['o open e uta'] }),
      s('soweli ni li wawa mute', 'Cet animal est très fort.', 'This animal is very strong.'),
      s('mi pali kepeken luka mi', 'Je travaille de mes mains.', 'I work with my hands.', { alts: ['mi pali kepeken luka'] }),
      s('mi wile e ni: sina kama', 'Je veux que tu viennes.', 'I want you to come.'),
      s('mi pilin e ni: ona li kama ala', 'Je pense qu’il ne viendra pas.', 'I think he isn’t coming.'),
    ],
  },
  {
    id: 'poka',
    title: { fr: 'Dans l’espace', en: 'Where things are' },
    words: ['sinpin', 'monsi', 'poka', 'insa', 'sewi', 'anpa'],
    notes: [
      {
        title: { fr: 'lon, puis la partie, puis la chose', en: 'lon, then the part, then the thing' },
        body: {
          fr: 'Ces mots sont des noms de lieux : « le dessus », « le côté ». Pour dire où l’on est, on les fait précéder de lon.',
          en: 'These words are names of places: “the top”, “the side”. To say where something is, put lon before them.',
        },
        examples: [
          ex('lon poka mi', 'à côté de moi', 'beside me'),
          ex('lon insa tomo', 'à l’intérieur de la maison', 'inside the house'),
          ex('lon monsi pi tomo mi', 'derrière ma maison', 'behind my house'),
        ],
      },
      {
        title: { fr: 'Ce sont aussi des parties du corps', en: 'They are body parts too' },
        body: { fr: 'sinpin est aussi le visage, monsi le dos, poka la hanche.', en: 'sinpin is also the face, monsi the back, poka the hip.' },
        examples: [ex('monsi mi li pilin ike', 'j’ai mal au dos', 'my back hurts')],
      },
    ],
    sentences: [
      s('mi lon poka sina', 'Je suis à côté de toi.', 'I’m beside you.'),
      s('sina lon sinpin mi', 'Tu es devant moi.', 'You’re in front of me.'),
      s('waso li lon sewi', 'L’oiseau est en haut.', 'The bird is up high.'),
      s('kala li lon anpa telo', 'Le poisson est sous l’eau.', 'The fish is under the water.'),
      s('soweli li lon insa tomo', 'L’animal est à l’intérieur de la maison.', 'The animal is inside the house.'),
      s('monsi mi li pilin ike', 'J’ai mal au dos.', 'My back hurts.'),
      s('o kama tawa poka mi', 'Viens près de moi.', 'Come to my side.'),
      s('jan li awen lon monsi tomo', 'Quelqu’un attend derrière la maison.', 'Someone is waiting behind the house.'),
      s('waso li tawa lon sewi tomo', 'L’oiseau vole au-dessus de la maison.', 'The bird is flying above the house.'),
    ],
  },
  {
    id: 'kule',
    title: { fr: 'Cinq couleurs', en: 'Five colours' },
    words: ['kule', 'loje', 'laso', 'jelo', 'walo', 'sike'],
    notes: [
      {
        title: { fr: 'Le monde en cinq couleurs', en: 'The world in five colours' },
        body: {
          fr: 'loje, laso, jelo, walo et pimeja suffisent. laso couvre à la fois le bleu et le vert. Pour préciser, on compare ou on combine.',
          en: 'loje, laso, jelo, walo and pimeja are enough. laso covers both blue and green. To be more precise, compare or combine.',
        },
        examples: [
          ex('laso sewi', 'bleu ciel', 'sky blue'),
          ex('loje jelo', 'orange', 'orange'),
          ex('pimeja walo', 'gris', 'grey'),
        ],
      },
    ],
    sentences: [
      s('kili ni li loje', 'Ce fruit est rouge.', 'This fruit is red.'),
      s('telo suli li laso', 'L’océan est bleu.', 'The ocean is blue.'),
      s('waso walo li kama', 'Un oiseau blanc arrive.', 'A white bird is coming.'),
      s('soweli pimeja li lape', 'L’animal noir dort.', 'The black animal is sleeping.'),
      s('suno li sike jelo', 'Le soleil est un cercle jaune.', 'The sun is a yellow circle.'),
      s('mi jo e sike loje', 'J’ai une balle rouge.', 'I have a red ball.'),
      s('kule seme li pona tawa sina?', 'Quelle couleur aimes-tu ?', 'Which colour do you like?'),
      s('tomo walo li lon ma ni', 'Il y a une maison blanche à cet endroit.', 'There is a white house in this place.'),
      s('kule mute li lon sitelen ni', 'Il y a beaucoup de couleurs dans cette image.', 'There are many colours in this picture.'),
    ],
  },
  {
    id: 'kasi',
    title: { fr: 'La nature et la matière', en: 'Nature and matter' },
    words: ['kasi', 'kon', 'lete', 'seli', 'kiwen', 'ko'],
    notes: [
      {
        title: { fr: 'Presque tout mot peut devenir un verbe', en: 'Almost any word can become a verb' },
        body: {
          fr: 'seli est la chaleur. Avec e, seli e moku, c’est donner de la chaleur à la nourriture : la cuire. Beaucoup de mots prennent ainsi le sens de « rendre comme ça ».',
          en: 'seli is heat. With e, seli e moku is giving heat to food: cooking it. Many words work this way, meaning “make it so”.',
        },
        examples: [ex('mi seli e telo', 'je fais chauffer de l’eau', 'I’m heating water'), ex('mi pona e ilo', 'je répare la machine', 'I’m fixing the machine')],
      },
      {
        title: { fr: 'Décrire plutôt que nommer', en: 'Describe rather than name' },
        body: {
          fr: 'Il n’existe pas de mot pour la neige. On décrit ce qu’on voit : une poudre blanche et froide. Une autre personne dirait peut-être autrement, et ce serait juste aussi.',
          en: 'There is no word for snow. You describe what you see: a cold white powder. Someone else might say it differently, and they would be right too.',
        },
        examples: [ex('ko lete walo', 'neige', 'snow'), ex('kasi suli', 'arbre', 'tree')],
      },
    ],
    sentences: [
      s('kon li lete', 'L’air est froid.', 'The air is cold.'),
      s('mi pilin lete', 'J’ai froid.', 'I feel cold.'),
      s('kasi li kama suli', 'La plante grandit.', 'The plant is growing.'),
      s('kiwen ni li suli mute', 'Cette pierre est énorme.', 'This stone is huge.'),
      s('o seli e moku!', 'Fais chauffer le repas !', 'Heat up the food!'),
      s('kon wawa li kama', 'Un vent fort arrive.', 'A strong wind is coming.'),
      s('telo seli li pona tawa mi', 'J’aime l’eau chaude.', 'I like hot water.'),
      s('kasi suli li lon poka tomo', 'Il y a un arbre à côté de la maison.', 'There is a tree beside the house.'),
      s('ko lete walo li kama tan sewi', 'Il neige.', 'It is snowing.', {
        alts: ['ko walo lete li kama tan sewi'],
        note: { fr: 'Mot à mot : une poudre froide et blanche vient du ciel.', en: 'Word for word: cold white powder comes from the sky.' },
      }),
    ],
  },
  {
    id: 'pipi',
    title: { fr: 'Bêtes et bruits', en: 'Creatures and noises' },
    words: ['pipi', 'akesi', 'mu', 'moli', 'kalama', 'nasa'],
    notes: [
      {
        title: { fr: 'Classer les animaux', en: 'Sorting animals' },
        body: {
          fr: 'Cinq mots se partagent le règne animal : soweli (animaux terrestres, surtout mammifères), waso (oiseaux), kala (poissons), akesi (reptiles et amphibiens), pipi (petites bêtes). Tous leurs cris se disent mu.',
          en: 'Five words share the animal kingdom: soweli (land animals, mostly mammals), waso (birds), kala (fish), akesi (reptiles and amphibians), pipi (bugs). Every noise they make is mu.',
        },
        examples: [ex('waso li mu', 'l’oiseau chante', 'the bird is singing'), ex('akesi telo', 'grenouille, amphibien', 'frog, amphibian')],
      },
      {
        title: { fr: 'kalama musi : la musique', en: 'kalama musi: music' },
        body: { fr: 'Un son fait pour le plaisir ou pour l’art.', en: 'Sound made for fun or for art.' },
        examples: [ex('mi kalama musi', 'je joue de la musique', 'I’m playing music')],
      },
    ],
    sentences: [
      s('soweli li mu', 'L’animal pousse un cri.', 'The animal makes a noise.'),
      s('o kalama ala!', 'Pas de bruit !', 'Don’t make noise!'),
      s('kasi mi li moli', 'Ma plante est morte.', 'My plant is dead.'),
      s('akesi li moku e pipi', 'Le lézard mange un insecte.', 'The lizard is eating a bug.'),
      s('o moli ala e pipi', 'Ne tue pas l’insecte.', 'Don’t kill the bug.'),
      s('pipi lili li pali mute', 'Les petits insectes travaillent beaucoup.', 'Small insects work a lot.'),
      s('mi kute e kalama musi', 'J’écoute de la musique.', 'I’m listening to music.'),
      s('kalama nasa li lon tomo', 'Il y a un bruit bizarre dans la maison.', 'There is a strange noise in the house.'),
      s('jan nasa li toki tawa waso', 'Une personne étrange parle aux oiseaux.', 'A strange person is talking to the birds.'),
    ],
  },
  {
    id: 'len',
    title: { fr: 'Les objets du quotidien', en: 'Everyday objects' },
    words: ['len', 'poki', 'supa', 'lupa', 'palisa', 'linja'],
    notes: [
      {
        title: { fr: 'La forme avant la fonction', en: 'Shape before function' },
        body: {
          fr: 'On nomme souvent un objet par sa forme : palisa s’il est long et dur, linja s’il est long et souple, supa s’il est plat, lipu s’il est plat et fin. On ajoute ensuite à quoi il sert.',
          en: 'Objects are often named by shape: palisa if long and hard, linja if long and flexible, supa if flat, lipu if flat and thin. Then add what it is for.',
        },
        examples: [
          ex('supa lape', 'lit', 'bed'),
          ex('linja lawa', 'cheveux', 'hair'),
          ex('palisa luka', 'doigt', 'finger'),
          ex('ilo toki', 'téléphone', 'phone'),
        ],
      },
    ],
    sentences: [
      s('len sina li pona', 'Tes vêtements sont jolis.', 'Your clothes are nice.'),
      s('moku li lon poki', 'La nourriture est dans la boîte.', 'The food is in the box.'),
      s('lipu li lon supa', 'Le livre est sur la table.', 'The book is on the table.'),
      s('o open e lupa', 'Ouvre la porte.', 'Open the door.'),
      s('linja lawa mi li pimeja', 'Mes cheveux sont noirs.', 'My hair is black.'),
      s('supa lape mi li pona', 'Mon lit est confortable.', 'My bed is comfortable.'),
      s('soweli li musi kepeken linja', 'L’animal joue avec une ficelle.', 'The animal is playing with a string.'),
      s('jan li jo e palisa suli', 'Quelqu’un tient un long bâton.', 'Someone is holding a long stick.'),
      s('o pana e len tawa poki', 'Mets les vêtements dans la boîte.', 'Put the clothes in the box.', { alts: ['o pana e len lon poki'] }),
    ],
  },
  {
    id: 'pan',
    title: { fr: 'À table', en: 'At the table' },
    words: ['mama', 'pan', 'suwi', 'namako', 'soko', 'mani'],
    notes: [
      {
        title: { fr: 'mama n’a pas de genre', en: 'mama has no gender' },
        body: {
          fr: 'mama désigne un parent, ou toute personne qui crée ou prend soin. Mère ou père, le mot est le même.',
          en: 'mama is a parent, or anyone who creates or cares for others. Mother or father, the word is the same.',
        },
        examples: [ex('mama mi', 'ma mère, mon père, mes parents', 'my mother, my father, my parents')],
      },
      {
        title: { fr: 'Composer un menu', en: 'Building a menu' },
        body: { fr: 'moku, telo et pan se combinent avec presque tout.', en: 'moku, telo and pan combine with almost anything.' },
        examples: [ex('pan suwi', 'gâteau', 'cake'), ex('telo kili', 'jus de fruits', 'fruit juice'), ex('telo pimeja wawa', 'café', 'coffee')],
      },
    ],
    sentences: [
      s('pan ni li suwi', 'Ce pain est sucré.', 'This bread is sweet.'),
      s('mi jo ala e mani', 'Je n’ai pas d’argent.', 'I have no money.', { alts: ['mi jo e mani ala'] }),
      s('mama sina li lon seme?', 'Où sont tes parents ?', 'Where are your parents?', { alts: ['mama sina li lon ma seme'] }),
      s('mama mi li pali e pan', 'Mon père fait du pain.', 'My father is making bread.'),
      s('mi wile e telo suwi', 'Je veux une boisson sucrée.', 'I want a sweet drink.'),
      s('soko li lon anpa kasi', 'Il y a des champignons sous la plante.', 'There are mushrooms under the plant.'),
      s('soweli lili ni li suwi a!', 'Ce petit animal est trop mignon !', 'This little animal is so cute!'),
      s('o pana ala e namako mute', 'Ne mets pas beaucoup d’épices.', 'Don’t add a lot of spice.'),
      s('soko ni li ike tawa sijelo', 'Ce champignon est mauvais pour le corps.', 'This mushroom is bad for the body.'),
    ],
  },
  {
    id: 'nanpa',
    title: { fr: 'Compter et acheter', en: 'Counting and buying' },
    words: ['wan', 'tu', 'nanpa', 'esun', 'nasin', 'weka'],
    notes: [
      {
        title: { fr: 'Compter en additionnant', en: 'Counting by adding' },
        body: {
          fr: 'wan vaut 1, tu 2, luka 5, mute 20 et ale 100. On les met côte à côte, du plus grand au plus petit, et on additionne. Au quotidien, beaucoup de gens disent simplement mute.',
          en: 'wan is 1, tu 2, luka 5, mute 20 and ale 100. Line them up from largest to smallest and add. In daily life many people just say mute.',
        },
        examples: [ex('tu wan', '3', '3'), ex('luka tu', '7', '7'), ex('mute luka luka wan', '31', '31')],
      },
      {
        title: { fr: 'nanpa pour le rang', en: 'nanpa for order' },
        body: { fr: 'nanpa devant un nombre donne sa position.', en: 'nanpa before a number gives its position.' },
        examples: [ex('jan nanpa wan', 'la première personne', 'the first person')],
      },
    ],
    sentences: [
      s('mi jo e soweli tu', 'J’ai deux animaux.', 'I have two animals.'),
      s('mi wile esun e pan', 'Je veux acheter du pain.', 'I want to buy bread.'),
      s('jan tu wan li kama', 'Trois personnes arrivent.', 'Three people are coming.'),
      s('ona li nanpa wan', 'Elle est première.', 'She is number one.'),
      s('mi jo e kili luka tu', 'J’ai sept fruits.', 'I have seven fruits.'),
      s('jan lawa li weka', 'Le chef est absent.', 'The leader is away.'),
      s('nasin ni li pona', 'Cette méthode est bonne.', 'This method is good.'),
      s('o weka e kiwen ni', 'Enlève cette pierre.', 'Remove this stone.'),
      s('ni li lipu mi nanpa tu', 'C’est mon deuxième livre.', 'This is my second book.'),
      s('tomo esun li lon nasin ni', 'Le magasin est sur cette route.', 'The shop is on this road.', { alts: ['esun li lon nasin ni'] }),
    ],
  },
  {
    id: 'pakala',
    title: { fr: 'Casser, couper, réparer', en: 'Break, cut, fix' },
    words: ['pakala', 'utala', 'kipisi', 'nena', 'leko', 'jaki'],
    notes: [
      {
        title: { fr: 'pakala !', en: 'pakala!' },
        body: {
          fr: 'Tout seul, pakala sert à jurer gentiment quand quelque chose tourne mal. En phrase, il décrit ce qui est cassé ou l’action de casser.',
          en: 'On its own, pakala is a mild swear word for when things go wrong. In a sentence, it describes something broken or the act of breaking.',
        },
        examples: [ex('pakala a!', 'zut !', 'damn!'), ex('mi pakala e ilo', 'j’ai cassé la machine', 'I broke the machine')],
      },
      {
        title: { fr: 'Des mots absents du premier livre', en: 'Words missing from the first book' },
        body: {
          fr: 'Le premier livre de Sonja Lang (2014) compte environ 120 mots. kipisi et leko n’y sont pas, mais la communauté les emploie. Certaines personnes s’en passent : kipisi peut se dire tu ou pakala selon le cas.',
          en: 'Sonja Lang’s first book (2014) has about 120 words. kipisi and leko are not in it, but the community uses them. Some people do without: kipisi can be tu or pakala depending on the case.',
        },
        examples: [ex('mi kipisi e pan', 'je coupe le pain', 'I’m cutting the bread')],
      },
    ],
    sentences: [
      s('pakala a!', 'Zut !', 'Damn!'),
      s('ilo mi li pakala', 'Mon appareil est cassé.', 'My device is broken.'),
      s('o weka e jaki', 'Enlève la saleté.', 'Clean up the dirt.'),
      s('ona mute li utala', 'Ils se battent.', 'They are fighting.'),
      s('mi kipisi e pan', 'Je coupe le pain.', 'I’m cutting the bread.'),
      s('telo jaki li lon poki', 'Il y a de l’eau sale dans le récipient.', 'There is dirty water in the container.'),
      s('nena suli li lon ma ni', 'Il y a une montagne dans ce pays.', 'There is a mountain in this country.'),
      s('utala li ike tawa jan ale', 'La guerre est mauvaise pour tout le monde.', 'War is bad for everyone.'),
      s('ona li pali e tomo kepeken leko', 'Elle construit une maison avec des blocs.', 'She is building a house out of blocks.'),
    ],
  },
  {
    id: 'jan-ale',
    title: { fr: 'Les gens', en: 'People' },
    words: ['meli', 'mije', 'tonsi', 'misikeke', 'monsuta', 'unpa'],
    notes: [
      {
        title: { fr: 'Le genre, seulement si on veut', en: 'Gender, only if you want' },
        body: {
          fr: 'jan et ona suffisent presque toujours. Quand le genre compte, on emploie meli, mije ou tonsi, seuls ou après un autre mot.',
          en: 'jan and ona are almost always enough. When gender matters, use meli, mije or tonsi, alone or after another word.',
        },
        examples: [ex('mama meli', 'mère', 'mother'), ex('mama mije', 'père', 'father')],
      },
      {
        title: { fr: 'Faire peur', en: 'Being scary' },
        body: {
          fr: 'monsuta est à la fois la peur et ce qui la provoque. Avec tawa, on précise à qui cela fait peur.',
          en: 'monsuta is both fear and what causes it. With tawa, you say who is scared.',
        },
        examples: [ex('ni li monsuta tawa mi', 'ça me fait peur', 'this scares me')],
      },
    ],
    sentences: [
      s('mi pilin monsuta', 'J’ai peur.', 'I’m scared.'),
      s('o moku e misikeke', 'Prends ton médicament.', 'Take your medicine.'),
      s('meli ni li mama mi', 'Cette femme est ma mère.', 'This woman is my mother.', { alts: ['mama mi li meli ni'] }),
      s('jan tonsi li lon kulupu mi', 'Il y a une personne non binaire dans mon groupe.', 'There is a non-binary person in my group.', { alts: ['tonsi li lon kulupu mi'] }),
      s('akesi suli li monsuta tawa mi', 'Les gros reptiles me font peur.', 'Big reptiles scare me.'),
      s('mije li pana e moku tawa soweli', 'L’homme donne à manger à l’animal.', 'The man is feeding the animal.'),
      s('monsuta li lon anpa pi supa lape', 'Il y a un monstre sous le lit.', 'There is a monster under the bed.'),
      s('meli en mije en tonsi li ken kama', 'Femmes, hommes et personnes non binaires peuvent venir.', 'Women, men and non-binary people can come.', { build: false }),
    ],
  },
  {
    id: 'nimi-ale',
    title: { fr: 'Les trois derniers mots', en: 'The last three words' },
    words: ['selo', 'n', 'kijetesantakalu'],
    notes: [
      {
        title: { fr: 'Le mot le plus long', en: 'The longest word' },
        body: {
          fr: 'kijetesantakalu a commencé comme une blague de Sonja Lang un premier avril. La communauté l’a adoptée. Le mot désigne le raton laveur et ses cousins.',
          en: 'kijetesantakalu began as an April Fools’ joke by Sonja Lang. The community adopted it. It means the raccoon and its relatives.',
        },
        examples: [ex('kijetesantakalu li suwi', 'les ratons laveurs sont mignons', 'raccoons are cute')],
      },
      {
        title: { fr: 'Et maintenant ?', en: 'What now?' },
        body: {
          fr: 'Tu as vu tous les mots courants. La suite se joue dans l’usage : lis, écris, parle avec d’autres. Quand un mot te manque, demande-toi ce que la chose est vraiment pour toi, et décris-la.',
          en: 'You have now met every common word. The rest comes from use: read, write, talk with others. When you lack a word, ask what the thing really is to you, and describe it.',
        },
        examples: [ex('o toki pona!', 'parle toki pona !', 'speak toki pona!')],
      },
    ],
    sentences: [
      s('selo kili li kiwen', 'La peau du fruit est dure.', 'The skin of the fruit is hard.'),
      s('n, mi sona ala', 'Euh, je ne sais pas.', 'Um, I don’t know.'),
      s('selo mi li loje tan suno', 'Ma peau est rouge à cause du soleil.', 'My skin is red from the sun.'),
      s('toki pona li pona tawa mi', 'J’aime le toki pona.', 'I like toki pona.'),
      s('kijetesantakalu li suwi, taso ona li nasa', 'Le raton laveur est mignon, mais il est bizarre.', 'The raccoon is cute, but it is weird.'),
      s('kijetesantakalu li alasa e moku lon poki jaki', 'Le raton laveur cherche à manger dans la poubelle.', 'The raccoon is looking for food in the bin.'),
      s('sina sona e nimi ale!', 'Tu connais tous les mots !', 'You know all the words!'),
    ],
  },
]

export const lessonById = new Map(lessons.map((l, i) => [l.id, { ...l, index: i }]))
export const lessonOfWord = new Map(lessons.flatMap((l) => l.words.map((w) => [w, l.id] as const)))
/** Identifiant stable d'une phrase : son texte sans ponctuation. */
export const sentenceId = (tp: string) => tp.replace(/[^A-Za-z ]/g, '').replace(/\s+/g, ' ').trim()
export const allSentences = lessons.flatMap((l) => l.sentences.map((x) => ({ ...x, id: sentenceId(x.tp), lesson: l.id })))
export const sentenceById = new Map(allSentences.map((x) => [x.id, x]))
