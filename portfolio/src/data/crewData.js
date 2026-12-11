export const SUNNY_ASSETS = {
  bg: '/assets/sunny/bg.jpg',
  luffy: '/assets/sunny/luffy.webp',
  zoro: '/assets/sunny/zoro.webp',
  nami: '/assets/sunny/nami.webp',
  usopp: '/assets/sunny/usopp.webp',
  sanji: '/assets/sunny/sanji.webp',
  chopper: '/assets/sunny/chopper.webp',
  robin: '/assets/sunny/robin.webp',
  franky: '/assets/sunny/franky.webp',
  brook: '/assets/sunny/brook.webp',
  jinbe: '/assets/sunny/jinbe.webp',
};

export const FRAME_SIZE = 240;
export const FRAME_NAMES = ['Idle', 'Walk / Run', 'Action 1', 'Action 2'];

export const TREAT_OPTIONS = [
  { color: '#f59e0b', reaction: 'SUGOI!' },
  { color: '#fb923c', reaction: 'Fresh!' },
  { color: '#38bdf8', reaction: 'SUPER!' },
  { color: '#f472b6', reaction: 'Sweet!' },
  { color: '#4ade80', reaction: 'Lovely!' },
];

export const CREW_SPECS = [
  {
    id: 'luffy', name: 'MONKEY D. LUFFY', role: 'CAPTAIN', tier: '10',
    hearts: 3, bounty: '฿ 3,000,000,000', serial: '#01', icons: ['utensils', 'crown'],
    bio: 'Rubber-powered captain of the Straw Hat Pirates chasing the One Piece. Fearless in battle, endlessly hungry, and fiercely loyal to every friend.',
    cardTop: '#991b1b', cardBot: '#1c0a0a', accent: '#f59e0b', heightScale: 1.0, speed: 1.55,
    behaviors: [
      { frame: 2, type: 'action', label: 'Devouring giant bone-in meat', bubble: 'Meat!' },
      { frame: 3, type: 'action', label: 'Cheering with arms raised high', bubble: 'Shishishi!' },
      { frame: 1, type: 'wander', label: 'Sprinting across the Sunny lawn', bubble: 'Adventure!' },
      { frame: 0, type: 'idle', label: 'Grinning on the wooden deck', bubble: 'Yo!' },
    ],
  },
  {
    id: 'zoro', name: 'RORONOA ZORO', role: 'SWORDSMAN', tier: '09',
    hearts: 3, bounty: '฿ 1,111,000,000', serial: '#02', icons: ['swords', 'flame'],
    bio: 'Master of Three-Sword Style aiming to become the World’s Greatest Swordsman. Splits his days between brutal training, napping, and getting hopelessly lost.',
    cardTop: '#14532d', cardBot: '#081c11', accent: '#4ade80', heightScale: 1.06, speed: 1.15,
    behaviors: [
      { frame: 2, type: 'idle', label: 'Napping peacefully on the grass', bubble: 'Zzz...' },
      { frame: 3, type: 'action', label: 'Practicing katana sword slashes', bubble: 'Slash!' },
      { frame: 1, type: 'wander', label: 'Wandering and somehow getting lost', bubble: 'Which way?' },
      { frame: 0, type: 'idle', label: 'Standing guard with three katanas', bubble: 'Hmph.' },
    ],
  },
  {
    id: 'nami', name: 'NAMI', role: 'NAVIGATOR', tier: '08',
    hearts: 2, bounty: '฿ 366,000,000', serial: '#03', icons: ['compass', 'zap'],
    bio: 'Brilliant cartographer who reads the Grand Line’s wildest weather with ease. Commands thunder with her Clima-Tact and guards the crew’s treasure fiercely.',
    cardTop: '#c2410c', cardBot: '#1f0d05', accent: '#fb923c', heightScale: 0.98, speed: 1.32,
    behaviors: [
      { frame: 2, type: 'action', label: 'Reading her sea chart & compass', bubble: 'North!' },
      { frame: 3, type: 'action', label: 'Twirling her Clima-Tact staff', bubble: 'Weather!' },
      { frame: 1, type: 'wander', label: 'Strolling near her tangerine tree', bubble: 'Fresh!' },
      { frame: 0, type: 'idle', label: 'Checking the breeze on deck', bubble: 'Nice breeze' },
    ],
  },
  {
    id: 'usopp', name: 'GOD USOPP', role: 'SNIPER', tier: '08',
    hearts: 2, bounty: '฿ 500,000,000', serial: '#04', icons: ['crosshair', 'wrench'],
    bio: 'Sharp-eyed sharpshooter and inventive tinkerer with tall tales to spare. When the crew needs a miracle shot from a mile away, Usopp never misses.',
    cardTop: '#854d0e', cardBot: '#1c1205', accent: '#facc15', heightScale: 1.0, speed: 1.38,
    behaviors: [
      { frame: 2, type: 'action', label: 'Aiming his giant Kabuto slingshot', bubble: 'Snipe!' },
      { frame: 3, type: 'action', label: 'Tinkering with gadgets & tools', bubble: 'Fixing!' },
      { frame: 1, type: 'wander', label: 'Sneaking across the ship deck', bubble: 'Careful...' },
      { frame: 0, type: 'idle', label: 'Bragging to 8,000 followers', bubble: 'I am Captain!' },
    ],
  },
  {
    id: 'sanji', name: 'VINSMOKE SANJI', role: 'COOK', tier: '09',
    hearts: 3, bounty: '฿ 1,032,000,000', serial: '#05', icons: ['flame', 'chef-hat'],
    bio: 'Black Leg martial artist and world-class chef searching for the All Blue. Never uses his hands in combat—only for crafting unforgettable feasts.',
    cardTop: '#1e3a8a', cardBot: '#091024', accent: '#60a5fa', heightScale: 1.05, speed: 1.35,
    behaviors: [
      { frame: 2, type: 'action', label: 'Flipping a flaming gourmet pan', bubble: 'Dinner!' },
      { frame: 3, type: 'action', label: 'Swooning over Nami & Robin', bubble: 'Mellorine!' },
      { frame: 1, type: 'wander', label: 'Strutting across the lawn', bubble: 'Ready!' },
      { frame: 0, type: 'idle', label: 'Keeping it cool on deck', bubble: 'All Blue...' },
    ],
  },
  {
    id: 'chopper', name: 'TONY TONY CHOPPER', role: 'DOCTOR', tier: '07',
    hearts: 3, bounty: '฿ 1,000', serial: '#06', icons: ['stethoscope', 'candy'],
    bio: 'Kind-hearted reindeer doctor who ate the Human-Human Fruit. Dreams of curing every illness in the world—and cannot hide his joy when complimented.',
    cardTop: '#be185d', cardBot: '#240715', accent: '#f472b6', heightScale: 0.72, speed: 1.48,
    behaviors: [
      { frame: 2, type: 'action', label: 'Enjoying fluffy pink cotton candy', bubble: 'Yum!' },
      { frame: 3, type: 'action', label: 'Doing his bashful wiggle dance', bubble: 'Shut up, idiot!' },
      { frame: 1, type: 'wander', label: 'Trotting cheerfully on the grass', bubble: 'Trot!' },
      { frame: 0, type: 'idle', label: 'Waving happily at the crew', bubble: 'Doctor ready!' },
    ],
  },
  {
    id: 'robin', name: 'NICO ROBIN', role: 'ARCHAEOLOGIST', tier: '09',
    hearts: 3, bounty: '฿ 930,000,000', serial: '#07', icons: ['book-open', 'flower-2'],
    bio: 'Calm scholar of Ohara who can decipher the ancient Poneglyphs. Commands blooming Hana Hana limbs with quiet grace and a fondness for dark humor.',
    cardTop: '#581c87', cardBot: '#150721', accent: '#c084fc', heightScale: 1.07, speed: 1.05,
    behaviors: [
      { frame: 2, type: 'action', label: 'Reading an ancient history tome', bubble: 'History' },
      { frame: 3, type: 'action', label: 'Blooming Hana Hana flower petals', bubble: 'Mil Fleur' },
      { frame: 1, type: 'wander', label: 'Strolling gracefully across deck', bubble: 'Fufufu...' },
      { frame: 0, type: 'idle', label: 'Watching the crew peacefully', bubble: 'Quiet afternoon' },
    ],
  },
  {
    id: 'franky', name: 'FRANKY', role: 'SHIPWRIGHT', tier: '08',
    hearts: 3, bounty: '฿ 394,000,000', serial: '#08', icons: ['star', 'cup-soda'],
    bio: 'Cola-powered cyborg shipwright who built the Thousand Sunny with his own hands. Loud, sentimental, and permanently operating at SUPER! energy.',
    cardTop: '#0e7490', cardBot: '#061c24', accent: '#22d3ee', heightScale: 1.24, speed: 1.18,
    behaviors: [
      { frame: 3, type: 'action', label: 'Striking his SUPER! star pose', bubble: 'SUPER!' },
      { frame: 2, type: 'action', label: 'Chugging ice-cold Cola', bubble: 'Cola!' },
      { frame: 1, type: 'wander', label: 'Checking the Sunny deck timbers', bubble: 'Solid!' },
      { frame: 0, type: 'idle', label: 'Flexing his cyborg forearms', bubble: 'Ow!' },
    ],
  },
  {
    id: 'brook', name: 'BROOK', role: 'MUSICIAN', tier: '08',
    hearts: 2, bounty: '฿ 383,000,000', serial: '#09', icons: ['music', 'coffee'],
    bio: 'Soul King and gentlemanly skeleton brought back by the Revive-Revive Fruit. Lifts the crew’s spirits with electric ballads, ice-cold swordplay, and skull jokes.',
    cardTop: '#334155', cardBot: '#090d14', accent: '#cbd5e1', heightScale: 1.22, speed: 1.25,
    behaviors: [
      { frame: 2, type: 'action', label: 'Shredding his Soul King guitar', bubble: 'Yohoho!' },
      { frame: 3, type: 'action', label: 'Sipping hot tea gracefully', bubble: 'Lovely!' },
      { frame: 1, type: 'wander', label: 'Strolling with his cane sword', bubble: 'Soul King' },
      { frame: 0, type: 'idle', label: 'Tipping his crown to the crew', bubble: 'Skull joke!' },
    ],
  },
  {
    id: 'jinbe', name: 'JINBE', role: 'HELMSMAN', tier: '09',
    hearts: 3, bounty: '฿ 1,100,000,000', serial: '#10', icons: ['droplets', 'anchor'],
    bio: 'First Son of the Sea and master of Fish-Man Karate. Steers the Thousand Sunny through impossible currents with unshakable calm and honor.',
    cardTop: '#1d4ed8', cardBot: '#07122b', accent: '#38bdf8', heightScale: 1.22, speed: 1.02,
    behaviors: [
      { frame: 2, type: 'idle', label: 'Meditating calmly cross-legged', bubble: 'Calm' },
      { frame: 3, type: 'action', label: 'Practicing Fish-Man Karate kata', bubble: 'Kata!' },
      { frame: 1, type: 'wander', label: 'Patrolling the deck steadily', bubble: 'Steady' },
      { frame: 0, type: 'idle', label: 'Smiling warmly at the crew', bubble: 'Wahaha!' },
    ],
  },
];
