// What there is to learn in each room. British English, aimed at Danish beginners.
// Level 1 uses the first six words and the easy sentences; level 2 uses everything.

import type { RoomId } from './house'

export type Word = { en: string; da: string; emoji: string }
export type Sentence = { en: string; da: string; emoji?: string }
export type StoryQuestion = { q: string; da: string; correct: string; wrong: string[] }
export type Story = { title: string; text: string; questions: StoryQuestion[] }

export type RoomContent = {
  topic: string
  words: Word[]
  easy: Sentence[]
  hard: Sentence[]
  story: Story
}

type PlayableRoom = Exclude<RoomId, 'landing' | 'gardenNorth' | 'frontSouth'>

export const CONTENT: Record<PlayableRoom, RoomContent> = {
  living: {
    topic: 'Familie',
    words: [
      { en: 'mum', da: 'mor', emoji: '👩' },
      { en: 'dad', da: 'far', emoji: '👨' },
      { en: 'sister', da: 'søster', emoji: '👧' },
      { en: 'brother', da: 'bror', emoji: '👦' },
      { en: 'baby', da: 'baby', emoji: '👶' },
      { en: 'sofa', da: 'sofa', emoji: '🛋️' },
      { en: 'grandma', da: 'bedstemor', emoji: '👵' },
      { en: 'grandpa', da: 'bedstefar', emoji: '👴' },
      { en: 'television', da: 'fjernsyn', emoji: '📺' },
      { en: 'light', da: 'lys', emoji: '💡' },
    ],
    easy: [
      { en: 'I love my mum.', da: 'Jeg elsker min mor.', emoji: '👩' },
      { en: 'This is my dad.', da: 'Det her er min far.', emoji: '👨' },
      { en: 'The baby is happy.', da: 'Babyen er glad.', emoji: '👶' },
      { en: 'We watch TV.', da: 'Vi ser fjernsyn.', emoji: '📺' },
    ],
    hard: [
      { en: 'My sister and I play on the sofa.', da: 'Min søster og jeg leger i sofaen.' },
      { en: 'Grandma reads a book to the baby.', da: 'Bedstemor læser en bog for babyen.' },
      { en: 'We watch TV together in the evening.', da: 'Vi ser fjernsyn sammen om aftenen.' },
    ],
    story: {
      title: 'Family time',
      text: 'It is Friday evening. The family is in the living room. Dad makes popcorn, and Mum finds a good film. The children sit on the sofa with a big blanket. Grandma calls on the phone and says hello.',
      questions: [
        { q: 'What day is it?', da: 'Hvilken dag er det?', correct: 'Friday', wrong: ['Monday', 'Sunday'] },
        { q: 'What does Dad make?', da: 'Hvad laver far?', correct: 'popcorn', wrong: ['pizza', 'tea'] },
        { q: 'Who calls on the phone?', da: 'Hvem ringer?', correct: 'Grandma', wrong: ['Grandpa', 'the dog'] },
      ],
    },
  },
  kitchen: {
    topic: 'Mad og drikke',
    words: [
      { en: 'apple', da: 'æble', emoji: '🍎' },
      { en: 'banana', da: 'banan', emoji: '🍌' },
      { en: 'bread', da: 'brød', emoji: '🍞' },
      { en: 'milk', da: 'mælk', emoji: '🥛' },
      { en: 'egg', da: 'æg', emoji: '🥚' },
      { en: 'cake', da: 'kage', emoji: '🍰' },
      { en: 'cheese', da: 'ost', emoji: '🧀' },
      { en: 'carrot', da: 'gulerod', emoji: '🥕' },
      { en: 'spoon', da: 'ske', emoji: '🥄' },
      { en: 'cup', da: 'kop', emoji: '☕' },
    ],
    easy: [
      { en: 'I like apples.', da: 'Jeg kan lide æbler.', emoji: '🍎' },
      { en: 'The milk is cold.', da: 'Mælken er kold.', emoji: '🥛' },
      { en: 'I am hungry.', da: 'Jeg er sulten.', emoji: '😋' },
      { en: 'The cake is yummy.', da: 'Kagen er lækker.', emoji: '🍰' },
    ],
    hard: [
      { en: 'Can I have some bread and cheese, please?', da: 'Må jeg få noget brød og ost?' },
      { en: 'My brother does not like carrots.', da: 'Min bror kan ikke lide gulerødder.' },
      { en: 'We eat breakfast in the kitchen every morning.', da: 'Vi spiser morgenmad i køkkenet hver morgen.' },
    ],
    story: {
      title: 'Pancake day',
      text: 'Today we make pancakes. We need eggs, milk and flour. Mum mixes it all in a big bowl. I put sugar and strawberries on my pancake. It is very yummy!',
      questions: [
        { q: 'What do they make?', da: 'Hvad laver de?', correct: 'pancakes', wrong: ['pizza', 'soup'] },
        { q: 'What do they need?', da: 'Hvad skal de bruge?', correct: 'eggs, milk and flour', wrong: ['apples and cheese', 'bread and butter'] },
        { q: 'What goes on the pancake?', da: 'Hvad kommer der på pandekagen?', correct: 'sugar and strawberries', wrong: ['ketchup', 'cheese'] },
      ],
    },
  },
  utility: {
    topic: 'Tøj og farver',
    words: [
      { en: 'sock', da: 'strømpe', emoji: '🧦' },
      { en: 'shoe', da: 'sko', emoji: '👟' },
      { en: 'jacket', da: 'jakke', emoji: '🧥' },
      { en: 'dress', da: 'kjole', emoji: '👗' },
      { en: 'red', da: 'rød', emoji: '🔴' },
      { en: 'blue', da: 'blå', emoji: '🔵' },
      { en: 'trousers', da: 'bukser', emoji: '👖' },
      { en: 'hat', da: 'hat', emoji: '👒' },
      { en: 'green', da: 'grøn', emoji: '🟢' },
      { en: 'yellow', da: 'gul', emoji: '🟡' },
    ],
    easy: [
      { en: 'My socks are red.', da: 'Mine strømper er røde.', emoji: '🧦' },
      { en: 'I have blue shoes.', da: 'Jeg har blå sko.', emoji: '👟' },
      { en: 'Put on your jacket.', da: 'Tag din jakke på.', emoji: '🧥' },
      { en: 'The dress is yellow.', da: 'Kjolen er gul.', emoji: '👗' },
    ],
    hard: [
      { en: 'The washing machine is full of dirty clothes.', da: 'Vaskemaskinen er fuld af beskidt tøj.' },
      { en: 'Where are my green trousers?', da: 'Hvor er mine grønne bukser?' },
      { en: 'I wear a warm hat when it is cold.', da: 'Jeg har en varm hue på, når det er koldt.' },
    ],
    story: {
      title: 'The lost sock',
      text: 'Tom has a problem. He can only find one red sock. He looks in the washing machine. He looks under the bed. At last he finds the sock. The cat is sleeping on it!',
      questions: [
        { q: 'What colour is the sock?', da: 'Hvilken farve har strømpen?', correct: 'red', wrong: ['blue', 'green'] },
        { q: 'Where does Tom look first?', da: 'Hvor kigger Tom først?', correct: 'in the washing machine', wrong: ['in the garden', 'in the car'] },
        { q: 'Who is sleeping on the sock?', da: 'Hvem sover på strømpen?', correct: 'the cat', wrong: ['the dog', 'Mum'] },
      ],
    },
  },
  bathroom: {
    topic: 'Kroppen',
    words: [
      { en: 'eye', da: 'øje', emoji: '👁️' },
      { en: 'ear', da: 'øre', emoji: '👂' },
      { en: 'nose', da: 'næse', emoji: '👃' },
      { en: 'mouth', da: 'mund', emoji: '👄' },
      { en: 'hand', da: 'hånd', emoji: '✋' },
      { en: 'foot', da: 'fod', emoji: '🦶' },
      { en: 'tooth', da: 'tand', emoji: '🦷' },
      { en: 'leg', da: 'ben', emoji: '🦵' },
      { en: 'arm', da: 'arm', emoji: '💪' },
      { en: 'hair', da: 'hår', emoji: '💇' },
    ],
    easy: [
      { en: 'Wash your hands.', da: 'Vask dine hænder.', emoji: '🧼' },
      { en: 'I brush my teeth.', da: 'Jeg børster tænder.', emoji: '🪥' },
      { en: 'My nose is red.', da: 'Min næse er rød.', emoji: '👃' },
      { en: 'I have two eyes.', da: 'Jeg har to øjne.', emoji: '👀' },
    ],
    hard: [
      { en: 'I brush my teeth in the morning and at night.', da: 'Jeg børster tænder om morgenen og om aftenen.' },
      { en: 'Close your eyes and touch your nose.', da: 'Luk øjnene og rør ved din næse.' },
      { en: 'My hair is wet after the bath.', da: 'Mit hår er vådt efter badet.' },
    ],
    story: {
      title: 'Bath time',
      text: 'It is seven o\'clock. Time for a bath! The water is warm, and there are lots of bubbles. I wash my hair and my feet. After the bath I brush my teeth and go to bed.',
      questions: [
        { q: 'What time is it?', da: 'Hvad er klokken?', correct: 'seven o\'clock', wrong: ['six o\'clock', 'nine o\'clock'] },
        { q: 'What is the water like?', da: 'Hvordan er vandet?', correct: 'warm', wrong: ['cold', 'green'] },
        { q: 'What happens after the bath?', da: 'Hvad sker der efter badet?', correct: 'I brush my teeth', wrong: ['I eat dinner', 'I play football'] },
      ],
    },
  },
  guestToilet: {
    topic: 'Badeværelset',
    words: [
      { en: 'soap', da: 'sæbe', emoji: '🧼' },
      { en: 'toothbrush', da: 'tandbørste', emoji: '🪥' },
      { en: 'toilet', da: 'toilet', emoji: '🚽' },
      { en: 'mirror', da: 'spejl', emoji: '🪞' },
      { en: 'shower', da: 'bruser', emoji: '🚿' },
      { en: 'bath', da: 'badekar', emoji: '🛁' },
      { en: 'toilet paper', da: 'toiletpapir', emoji: '🧻' },
      { en: 'sponge', da: 'svamp', emoji: '🧽' },
      { en: 'bubbles', da: 'bobler', emoji: '🫧' },
      { en: 'lipstick', da: 'læbestift', emoji: '💄' },
    ],
    easy: [
      { en: 'Look in the mirror.', da: 'Kig i spejlet.', emoji: '🪞' },
      { en: 'The soap smells good.', da: 'Sæben dufter godt.', emoji: '🧼' },
      { en: 'Flush the toilet.', da: 'Træk ud i toilettet.', emoji: '🚽' },
      { en: 'I like bubbles.', da: 'Jeg kan lide bobler.', emoji: '🫧' },
    ],
    hard: [
      { en: 'Do not forget to wash your hands.', da: 'Glem ikke at vaske dine hænder.' },
      { en: 'There is no more toilet paper.', da: 'Der er ikke mere toiletpapir.' },
      { en: 'I can see my face in the mirror.', da: 'Jeg kan se mit ansigt i spejlet.' },
    ],
    story: {
      title: 'A small room',
      text: 'The guest toilet is a small room near the front door. There is a toilet, a sink and a little mirror. Visitors use it when they come to the house. Please remember to wash your hands!',
      questions: [
        { q: 'Where is the guest toilet?', da: 'Hvor er gæstetoilettet?', correct: 'near the front door', wrong: ['upstairs', 'in the garage'] },
        { q: 'What is little?', da: 'Hvad er lille?', correct: 'the mirror', wrong: ['the house', 'the garden'] },
        { q: 'Who uses it?', da: 'Hvem bruger det?', correct: 'visitors', wrong: ['the cat', 'nobody'] },
      ],
    },
  },
  entrance: {
    topic: 'Hilsner',
    words: [
      { en: 'hello', da: 'hej', emoji: '👋' },
      { en: 'thank you', da: 'tak', emoji: '🙏' },
      { en: 'yes', da: 'ja', emoji: '👍' },
      { en: 'no', da: 'nej', emoji: '👎' },
      { en: 'door', da: 'dør', emoji: '🚪' },
      { en: 'key', da: 'nøgle', emoji: '🔑' },
      { en: 'good morning', da: 'godmorgen', emoji: '🌅' },
      { en: 'good night', da: 'godnat', emoji: '🌙' },
      { en: 'umbrella', da: 'paraply', emoji: '☂️' },
      { en: 'boots', da: 'støvler', emoji: '🥾' },
    ],
    easy: [
      { en: 'Hello, how are you?', da: 'Hej, hvordan har du det?', emoji: '👋' },
      { en: 'I am fine, thank you.', da: 'Jeg har det fint, tak.', emoji: '😊' },
      { en: 'Open the door.', da: 'Luk døren op.', emoji: '🚪' },
      { en: 'Where is my key?', da: 'Hvor er min nøgle?', emoji: '🔑' },
    ],
    hard: [
      { en: 'Can you open the door for me, please?', da: 'Vil du åbne døren for mig?' },
      { en: 'Where are my keys and my umbrella?', da: 'Hvor er mine nøgler og min paraply?' },
      { en: 'Good morning! It is time to go to school.', da: 'Godmorgen! Det er tid til at gå i skole.' },
    ],
    story: {
      title: 'Visitors',
      text: 'Ding-dong! Somebody is at the front door. It is Grandpa and Grandma. "Hello! Come in!" I say. They take off their boots and hang up their coats. Grandma gives me a big hug.',
      questions: [
        { q: 'Who is at the door?', da: 'Hvem står ved døren?', correct: 'Grandpa and Grandma', wrong: ['the postman', 'a dog'] },
        { q: 'What do they take off?', da: 'Hvad tager de af?', correct: 'their boots', wrong: ['their hats', 'their glasses'] },
        { q: 'What does Grandma give me?', da: 'Hvad giver bedstemor mig?', correct: 'a big hug', wrong: ['a cake', 'a key'] },
      ],
    },
  },
  playroom: {
    topic: 'Legetøj',
    words: [
      { en: 'teddy bear', da: 'bamse', emoji: '🧸' },
      { en: 'ball', da: 'bold', emoji: '🏐' },
      { en: 'kite', da: 'drage', emoji: '🪁' },
      { en: 'robot', da: 'robot', emoji: '🤖' },
      { en: 'balloon', da: 'ballon', emoji: '🎈' },
      { en: 'drum', da: 'tromme', emoji: '🥁' },
      { en: 'doll', da: 'dukke', emoji: '🪆' },
      { en: 'dice', da: 'terning', emoji: '🎲' },
      { en: 'puzzle', da: 'puslespil', emoji: '🧩' },
      { en: 'guitar', da: 'guitar', emoji: '🎸' },
    ],
    easy: [
      { en: 'Let us play a game.', da: 'Lad os spille et spil.', emoji: '🎲' },
      { en: 'My teddy is soft.', da: 'Min bamse er blød.', emoji: '🧸' },
      { en: 'The robot can dance.', da: 'Robotten kan danse.', emoji: '🤖' },
      { en: 'I play the drum.', da: 'Jeg spiller på tromme.', emoji: '🥁' },
    ],
    hard: [
      { en: 'Can you help me with this puzzle?', da: 'Kan du hjælpe mig med det her puslespil?' },
      { en: 'We build a tall tower with blocks.', da: 'Vi bygger et højt tårn af klodser.' },
      { en: 'My favourite toy is a red robot.', da: 'Mit yndlingslegetøj er en rød robot.' },
    ],
    story: {
      title: 'A rainy day',
      text: 'It is raining, so we play inside. My brother builds a castle with blocks. I make a big puzzle with a hundred pieces. Then we play music. He plays the drum, and I play the guitar. It is very loud!',
      questions: [
        { q: 'Why do they play inside?', da: 'Hvorfor leger de indenfor?', correct: 'because it is raining', wrong: ['because it is night', 'because it is hot'] },
        { q: 'What does the brother build?', da: 'Hvad bygger broren?', correct: 'a castle', wrong: ['a car', 'a robot'] },
        { q: 'Who plays the drum?', da: 'Hvem spiller på tromme?', correct: 'the brother', wrong: ['Dad', 'the cat'] },
      ],
    },
  },
  office: {
    topic: 'Skoleting',
    words: [
      { en: 'book', da: 'bog', emoji: '📕' },
      { en: 'pencil', da: 'blyant', emoji: '✏️' },
      { en: 'computer', da: 'computer', emoji: '💻' },
      { en: 'phone', da: 'telefon', emoji: '📱' },
      { en: 'scissors', da: 'saks', emoji: '✂️' },
      { en: 'clock', da: 'ur', emoji: '🕒' },
      { en: 'pen', da: 'kuglepen', emoji: '🖊️' },
      { en: 'ruler', da: 'lineal', emoji: '📏' },
      { en: 'paper', da: 'papir', emoji: '📄' },
      { en: 'school bag', da: 'skoletaske', emoji: '🎒' },
    ],
    easy: [
      { en: 'I read a book.', da: 'Jeg læser en bog.', emoji: '📕' },
      { en: 'Mum works on the computer.', da: 'Mor arbejder på computeren.', emoji: '💻' },
      { en: 'Where is my pencil?', da: 'Hvor er min blyant?', emoji: '✏️' },
      { en: 'The phone is ringing.', da: 'Telefonen ringer.', emoji: '📱' },
    ],
    hard: [
      { en: 'Can I borrow your scissors and ruler?', da: 'Må jeg låne din saks og lineal?' },
      { en: 'I do my homework after school.', da: 'Jeg laver lektier efter skole.' },
      { en: 'What time is it? It is three o\'clock.', da: 'Hvad er klokken? Den er tre.' },
    ],
    story: {
      title: 'Homework',
      text: 'After school I sit in the office and do my homework. I need a pencil, a ruler and some paper. My English homework is easy, but my maths homework is difficult. When I finish, I put my books in my school bag.',
      questions: [
        { q: 'Where do I do my homework?', da: 'Hvor laver jeg lektier?', correct: 'in the office', wrong: ['in the kitchen', 'in the garden'] },
        { q: 'Which homework is easy?', da: 'Hvilke lektier er nemme?', correct: 'English', wrong: ['maths', 'music'] },
        { q: 'Where do I put my books?', da: 'Hvor lægger jeg mine bøger?', correct: 'in my school bag', wrong: ['on the floor', 'in the fridge'] },
      ],
    },
  },
  kidRoomDown: {
    topic: 'Dyr',
    words: [
      { en: 'cat', da: 'kat', emoji: '🐱' },
      { en: 'dog', da: 'hund', emoji: '🐶' },
      { en: 'horse', da: 'hest', emoji: '🐴' },
      { en: 'rabbit', da: 'kanin', emoji: '🐰' },
      { en: 'unicorn', da: 'enhjørning', emoji: '🦄' },
      { en: 'fish', da: 'fisk', emoji: '🐟' },
      { en: 'mouse', da: 'mus', emoji: '🐭' },
      { en: 'pig', da: 'gris', emoji: '🐷' },
      { en: 'cow', da: 'ko', emoji: '🐮' },
      { en: 'duck', da: 'and', emoji: '🦆' },
    ],
    easy: [
      { en: 'I have a cat.', da: 'Jeg har en kat.', emoji: '🐱' },
      { en: 'The dog can run.', da: 'Hunden kan løbe.', emoji: '🐶' },
      { en: 'The horse is big.', da: 'Hesten er stor.', emoji: '🐴' },
      { en: 'My rabbit is white.', da: 'Min kanin er hvid.', emoji: '🐰' },
    ],
    hard: [
      { en: 'My favourite animal is a unicorn.', da: 'Mit yndlingsdyr er en enhjørning.' },
      { en: 'The little mouse is hiding under the bed.', da: 'Den lille mus gemmer sig under sengen.' },
      { en: 'Can I have a dog for my birthday?', da: 'Må jeg få en hund til min fødselsdag?' },
    ],
    story: {
      title: 'My pets',
      text: 'In my room I have two pets. I have a fish called Bubbles and a rabbit called Snow. Bubbles is orange and lives in a bowl. Snow is white and likes carrots. Every morning I give them food and water.',
      questions: [
        { q: 'How many pets do I have?', da: 'Hvor mange kæledyr har jeg?', correct: 'two', wrong: ['one', 'five'] },
        { q: 'What colour is Bubbles?', da: 'Hvilken farve har Bubbles?', correct: 'orange', wrong: ['white', 'green'] },
        { q: 'What does Snow like?', da: 'Hvad kan Snow lide?', correct: 'carrots', wrong: ['fish', 'cake'] },
      ],
    },
  },
  kidRoomUp: {
    topic: 'Sport og fritid',
    words: [
      { en: 'football', da: 'fodbold', emoji: '⚽' },
      { en: 'goal', da: 'mål', emoji: '🥅' },
      { en: 'trophy', da: 'pokal', emoji: '🏆' },
      { en: 'swim', da: 'svømme', emoji: '🏊' },
      { en: 'run', da: 'løbe', emoji: '🏃' },
      { en: 'video game', da: 'computerspil', emoji: '🎮' },
      { en: 'basketball', da: 'basketball', emoji: '🏀' },
      { en: 'tennis', da: 'tennis', emoji: '🎾' },
      { en: 'skateboard', da: 'skateboard', emoji: '🛹' },
      { en: 'music', da: 'musik', emoji: '🎵' },
    ],
    easy: [
      { en: 'I play football.', da: 'Jeg spiller fodbold.', emoji: '⚽' },
      { en: 'We won the cup!', da: 'Vi vandt pokalen!', emoji: '🏆' },
      { en: 'I can swim fast.', da: 'Jeg kan svømme hurtigt.', emoji: '🏊' },
      { en: 'I like video games.', da: 'Jeg kan lide computerspil.', emoji: '🎮' },
    ],
    hard: [
      { en: 'He scores a goal in the last minute.', da: 'Han scorer et mål i sidste minut.' },
      { en: 'On Saturday we have a football match.', da: 'På lørdag har vi en fodboldkamp.' },
      { en: 'I listen to music in my room.', da: 'Jeg hører musik på mit værelse.' },
    ],
    story: {
      title: 'The big match',
      text: 'On Saturday my team plays a big match. It is cold and windy. At half-time the score is nil-nil. In the last minute I kick the ball, and it goes into the goal! We win one-nil, and we get a trophy.',
      questions: [
        { q: 'When is the match?', da: 'Hvornår er kampen?', correct: 'on Saturday', wrong: ['on Monday', 'on Friday'] },
        { q: 'What is the weather like?', da: 'Hvordan er vejret?', correct: 'cold and windy', wrong: ['hot and sunny', 'snowy'] },
        { q: 'What do they get?', da: 'Hvad får de?', correct: 'a trophy', wrong: ['a pizza', 'a new ball'] },
      ],
    },
  },
  conservatory: {
    topic: 'Vejr og natur',
    words: [
      { en: 'sun', da: 'sol', emoji: '☀️' },
      { en: 'rain', da: 'regn', emoji: '🌧️' },
      { en: 'snow', da: 'sne', emoji: '❄️' },
      { en: 'flower', da: 'blomst', emoji: '🌸' },
      { en: 'tree', da: 'træ', emoji: '🌳' },
      { en: 'bird', da: 'fugl', emoji: '🐦' },
      { en: 'cloud', da: 'sky', emoji: '☁️' },
      { en: 'wind', da: 'vind', emoji: '💨' },
      { en: 'rainbow', da: 'regnbue', emoji: '🌈' },
      { en: 'butterfly', da: 'sommerfugl', emoji: '🦋' },
    ],
    easy: [
      { en: 'The sun is hot.', da: 'Solen er varm.', emoji: '☀️' },
      { en: 'It is raining.', da: 'Det regner.', emoji: '🌧️' },
      { en: 'I see a bird.', da: 'Jeg ser en fugl.', emoji: '🐦' },
      { en: 'Look, a rainbow!', da: 'Se, en regnbue!', emoji: '🌈' },
    ],
    hard: [
      { en: 'In winter it is cold and there is snow.', da: 'Om vinteren er det koldt, og der er sne.' },
      { en: 'We eat dinner in the conservatory in summer.', da: 'Vi spiser aftensmad i udestuen om sommeren.' },
      { en: 'A beautiful butterfly sits on the flower.', da: 'En smuk sommerfugl sidder på blomsten.' },
    ],
    story: {
      title: 'Weather watch',
      text: 'From the conservatory we can see the whole garden. In the morning it was sunny, but now there are big grey clouds. Soon it starts to rain. When the rain stops, we see a rainbow over the trees.',
      questions: [
        { q: 'What can we see from the conservatory?', da: 'Hvad kan vi se fra udestuen?', correct: 'the whole garden', wrong: ['the street', 'the kitchen'] },
        { q: 'What was the weather like in the morning?', da: 'Hvordan var vejret om morgenen?', correct: 'sunny', wrong: ['snowy', 'rainy'] },
        { q: 'What do we see after the rain?', da: 'Hvad ser vi efter regnen?', correct: 'a rainbow', wrong: ['a plane', 'snow'] },
      ],
    },
  },
  garage: {
    topic: 'Transport og værktøj',
    words: [
      { en: 'car', da: 'bil', emoji: '🚗' },
      { en: 'bike', da: 'cykel', emoji: '🚲' },
      { en: 'bus', da: 'bus', emoji: '🚌' },
      { en: 'train', da: 'tog', emoji: '🚆' },
      { en: 'plane', da: 'fly', emoji: '✈️' },
      { en: 'hammer', da: 'hammer', emoji: '🔨' },
      { en: 'boat', da: 'båd', emoji: '⛵' },
      { en: 'tractor', da: 'traktor', emoji: '🚜' },
      { en: 'ladder', da: 'stige', emoji: '🪜' },
      { en: 'helmet', da: 'hjelm', emoji: '⛑️' },
    ],
    easy: [
      { en: 'The car is red.', da: 'Bilen er rød.', emoji: '🚗' },
      { en: 'I ride my bike.', da: 'Jeg cykler på min cykel.', emoji: '🚲' },
      { en: 'Dad has a hammer.', da: 'Far har en hammer.', emoji: '🔨' },
      { en: 'The bus is late.', da: 'Bussen er forsinket.', emoji: '🚌' },
    ],
    hard: [
      { en: 'Put on your helmet before you ride your bike.', da: 'Tag din hjelm på, før du cykler.' },
      { en: 'We go to the airport by train.', da: 'Vi tager toget til lufthavnen.' },
      { en: 'The ladder is next to the car in the garage.', da: 'Stigen står ved siden af bilen i garagen.' },
    ],
    story: {
      title: 'Fix the bike',
      text: 'My bike has a flat tyre. Dad and I go to the garage. We find a pump and some tools. Dad fixes the tyre, and I pump air into it. Now I can ride my bike to school again.',
      questions: [
        { q: 'What is wrong with the bike?', da: 'Hvad er der galt med cyklen?', correct: 'a flat tyre', wrong: ['no bell', 'a broken light'] },
        { q: 'Where do they go?', da: 'Hvor går de hen?', correct: 'to the garage', wrong: ['to the shop', 'to the kitchen'] },
        { q: 'Where can I ride now?', da: 'Hvor kan jeg cykle hen nu?', correct: 'to school', wrong: ['to the moon', 'to bed'] },
      ],
    },
  },
  bedroom: {
    topic: 'Tal og sengetid',
    words: [
      { en: 'one', da: 'en', emoji: '1️⃣' },
      { en: 'two', da: 'to', emoji: '2️⃣' },
      { en: 'three', da: 'tre', emoji: '3️⃣' },
      { en: 'four', da: 'fire', emoji: '4️⃣' },
      { en: 'five', da: 'fem', emoji: '5️⃣' },
      { en: 'six', da: 'seks', emoji: '6️⃣' },
      { en: 'seven', da: 'syv', emoji: '7️⃣' },
      { en: 'eight', da: 'otte', emoji: '8️⃣' },
      { en: 'nine', da: 'ni', emoji: '9️⃣' },
      { en: 'ten', da: 'ti', emoji: '🔟' },
    ],
    easy: [
      { en: 'Good night, sleep well.', da: 'Godnat, sov godt.', emoji: '🌙' },
      { en: 'The bed is big.', da: 'Sengen er stor.', emoji: '🛏️' },
      { en: 'Count the sheep.', da: 'Tæl fårene.', emoji: '🐑' },
      { en: 'I am tired.', da: 'Jeg er træt.', emoji: '😴' },
    ],
    hard: [
      { en: 'I go to bed at eight o\'clock.', da: 'Jeg går i seng klokken otte.' },
      { en: 'One, two, three sheep jump over the fence.', da: 'Et, to, tre får hopper over hegnet.' },
      { en: 'Mum reads me a story before I sleep.', da: 'Mor læser en historie for mig, før jeg sover.' },
    ],
    story: {
      title: 'Counting sheep',
      text: 'It is late, but I cannot sleep. Mum says, "Count sheep!" So I close my eyes. One sheep, two sheep, three sheep. At ten sheep I am very tired. At twelve sheep I am asleep.',
      questions: [
        { q: 'What does Mum say?', da: 'Hvad siger mor?', correct: 'Count sheep!', wrong: ['Eat a cake!', 'Go outside!'] },
        { q: 'What do I close?', da: 'Hvad lukker jeg?', correct: 'my eyes', wrong: ['the door', 'the window'] },
        { q: 'When am I asleep?', da: 'Hvornår sover jeg?', correct: 'at twelve sheep', wrong: ['at two sheep', 'at five sheep'] },
      ],
    },
  },
}

export function contentFor(room: RoomId): RoomContent | null {
  return (CONTENT as Partial<Record<RoomId, RoomContent>>)[room] ?? null
}
