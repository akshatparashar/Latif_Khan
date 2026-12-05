// Every word about Latif, taken from his artist profile, CV and the Hamira brochure.
const m = (n: string) => `/media/${n}.webp`;

export const NAV = [
  { id: 'story', label: 'Story' },
  { id: 'music', label: 'Music' },
  { id: 'roots', label: 'Roots' },
  { id: 'journey', label: 'Journey' },
  { id: 'events', label: 'Events' },
  { id: 'contact', label: 'Contact' },
] as const;

export const HERO = {
  img: m('latif-hero'),
  line: 'Dholak, khartal and voice of the Manganiyar. From Hamira, a village in the Thar, to stages in eight countries.',
};

/* Story: the staircase. One sentence, five steps. */
export const STAIR = ['I was five', 'when my hands', 'first found', 'the dholak.', 'Nobody taught me.'];
export const STORY = {
  text: 'My grandfather, the late Padma Shri Sakar Khan, was my first teacher. I learned the way every Manganiyar child does, by sitting close and listening. In his last years I sat beside him at home and kept time for his kamaicha.',
  then: 'The dholak came first, then the khartal and the manjira, and with them the songs. I still play where this music has always lived, at the births and weddings of the families we have sung for across generations.',
  photos: [
    { src: m('latif-bw'), w: 1177, h: 1400, alt: 'Latif Khan raises a hand mid-song, the dholak in his lap, in black and white' },
    { src: m('latif-raise'), w: 1050, h: 1400, alt: 'Latif Khan in a saffron and indigo safa, one hand raised, singing in the desert' },
  ],
};

export const STATS = [
  { value: '5', label: 'his age when the dholak came to him' },
  { value: '200+', label: 'concerts' },
  { value: '8+', label: 'countries' },
];

/* Music: the only section with sound. Eight bols of the keherwa. */
export type Stroke = 'bass' | 'treble' | 'tip' | 'both';
export const BOLS: { dev: string; lat: string; kind: Stroke }[] = [
  { dev: 'धा', lat: 'dha', kind: 'both' },
  { dev: 'गे', lat: 'ge', kind: 'bass' },
  { dev: 'ना', lat: 'na', kind: 'treble' },
  { dev: 'ति', lat: 'ti', kind: 'tip' },
  { dev: 'ना', lat: 'na', kind: 'treble' },
  { dev: 'क', lat: 'ka', kind: 'tip' },
  { dev: 'धी', lat: 'dhi', kind: 'both' },
  { dev: 'ना', lat: 'na', kind: 'treble' },
];

export const INSTRUMENTS = [
  { name: 'Dholak', dev: 'ढोलक', text: 'The two-headed drum he has played since he was five. It sets the pulse that everything else follows.', img: m('dholak-close') },
  { name: 'Khartal', dev: 'खड़ताल', text: 'Four pieces of sheesham wood, two in each hand, clapped into rolls that race the drum.', img: m('night-harmonium') },
  { name: 'Manjira', dev: 'मंजीरा', text: 'Small brass cymbals that keep the cycle bright beneath the voice.', img: m('night-trio') },
  { name: 'Voice', dev: 'आवाज़', text: 'Folk songs of the desert, sung the way they were handed to him at home.', img: m('fort-night') },
];

/* Roots */
export const LINEAGE = [
  { name: 'Chuhar Khan', role: 'Great-grandfather', craft: 'Kamaicha' },
  { name: 'Sakar Khan', role: 'Grandfather and first teacher', craft: 'Kamaicha · Padma Shri, 2012' },
  { name: 'Latif Khan', role: 'The third generation', craft: 'Dholak, khartal and voice' },
];

export const HAMIRA = {
  text: 'A small village among the golden dunes, half an hour from Jaisalmer. Sakar Khan was born here in 1938, and it is known to this day as a home of the kamaicha. Every journey of Latif’s begins and ends here.',
  visit: ['A guided walk through the village', 'Time with the folk musicians of Hamira', 'A live session, sitting on the ground with them', 'Pottery or craft, when available', 'A traditional village lunch in a family home'],
  day: [
    { when: 'Morning', title: 'Walk the village', text: 'A guided walk through Hamira’s lanes, courtyards and the dunes beyond.', img: m('duo-desert'), shape: 'circle' },
    { when: 'Late morning', title: 'Meet the musicians', text: 'Sit with the Manganiyar families and hear the kamaicha up close.', img: m('kamaicha'), shape: 'arch' },
    { when: 'Midday', title: 'Craft and clay', text: 'Pottery or local craft, when the potters are working that day.', img: m('night-hands'), shape: 'round' },
    { when: 'Afternoon', title: 'Lunch at home', text: 'A traditional village meal, cooked and shared in a family home.', img: m('night-ensemble'), shape: 'circle' },
    { when: 'Golden hour', title: 'The live session', text: 'Dholak, khartal and voice on the open ground as the light goes gold.', img: m('latif-drum'), shape: 'arch' },
  ],
  photo: { src: m('duo-desert'), w: 1600, h: 1200, alt: 'Latif Khan with the dholak and Sawai Khan with the kamaicha, seated on a carpet in the desert' },
};

/* On stage: prints */
export const PRINTS = [
  { src: m('night-robe'), w: 852, h: 1280, alt: 'A dervish in a black robe waits under marigold garlands before the dance', shape: 'arch' },
  { src: m('stage-blue'), w: 1280, h: 853, alt: 'The ensemble dancing on a concert stage under blue and white lights', shape: 'wide' },
  { src: m('fest-wave'), w: 1280, h: 960, alt: 'Latif Khan raises an arm to the crowd at the end of a festival set', shape: 'wide' },
  { src: m('night-dervish'), w: 1280, h: 852, alt: 'A dervish whirls in a garden concert lit by marigold garlands', shape: 'wide' },
  { src: m('stage-green'), w: 1280, h: 853, alt: 'The ensemble seated in a row on a concert stage under green light', shape: 'arch' },
];

export const MOMENTS = [
  { src: m('night-dervish'), caption: 'A dervish turns while the ensemble plays' },
  { src: m('fest-line'), caption: 'Taking the bow, festival stage' },
  { src: m('night-hands'), caption: 'Dholak and kamaicha by candlelight' },
  { src: m('fest-wave'), caption: 'After the last song' },
  { src: m('fort-stage'), caption: 'An open-air concert beneath a fort' },
  { src: m('night-ensemble'), caption: 'A garden concert, lit by marigolds' },
  { src: m('stage-piano'), caption: 'A concert hall, folk beside the grand piano' },
  { src: m('fest-embrace'), caption: 'Embraces on stage' },
];

/* Journey: index rows, each with its own picture */
export const PLACES = [
  { city: 'Hamira', where: 'Where it began, at the age of five', img: m('duo-tree') },
  { city: 'Jodhpur', where: 'RIFF · World Sacred Spirit Festival', img: m('fort-stage') },
  { city: 'Jaipur', where: 'Jawahar Kala Kendra · Jaipur Literature Festival', img: m('night-trio') },
  { city: 'Delhi', where: 'Jahan-e-Khusrau', img: m('night-hands') },
  { city: 'Mumbai', where: 'NCPA · NMACC · NH7 Weekender', img: m('stage-blue') },
  { city: 'Washington DC', where: 'The Kennedy Center', img: m('stage-piano') },
  { city: 'Adelaide', where: 'WOMADelaide', img: m('stage-green') },
  { city: 'Melbourne · Perth', where: 'International arts festivals', img: m('fest-line') },
  { city: 'Penang', where: 'Penang Arts Festival', img: m('fest-crowd') },
  { city: 'Ghent', where: 'The Grand Theatre', img: m('fest-eye') },
  { city: 'France', where: 'Abbaye des Vaux-de-Cernay', img: m('night-dervish') },
  { city: 'Dubai', where: 'Marina Beach', img: m('fest-wave') },
];

export const COLLABORATORS = ['Pandit Vishwa Mohan Bhatt', 'Malini Awasthi', 'Kaushiki Chakraborty', 'Rahul Sharma', 'Salil Bhatt', 'Pandit Pranshu Chatur Lal', 'Smita Bellur', 'Bhawani Shankar', 'Yossi Fine', 'Wouter Kellerman', 'George Brooks'];

export const HONOURS = ['Jawahar Kala Kendra', 'UNESCO', 'Jaipur Virasat Foundation', 'District Collector of Jaisalmer', 'Nokia Music'];
export const SEEN_ON = ['Coke Studio', 'India’s Got Talent', 'Rising Star', 'G20 Summit', 'Jaipur Literature Festival'];

export const THOUGHT = 'A wedding in my village and a concert hall across the sea ask the same thing of me. Play it true.';

/* Contact: the manager */
export const CONTACT = {
  manager: 'Yakub Khan',
  phone: '+91 90796 30033',
  tel: 'tel:+919079630033',
  whatsapp: 'https://wa.me/919079630033?text=' + encodeURIComponent('Namaste Yakub ji, I am writing about Latif Khan.'),
  email: 'latif2881@gmail.com',
  instagram: 'https://www.instagram.com/musician_latif_khan/',
  handle: '@musician_latif_khan',
  home: 'Hamira, Jaisalmer, Rajasthan',
  coords: '27°00′ N · 71°04′ E',
};

export const STRIP = [m('latif-drum'), m('night-ensemble'), m('fest-embrace'), m('dholak-close'), m('on-the-road'), m('night-harmonium'), m('fest-crowd'), m('duo-tree'), m('stage-green'), m('night-dervish'), m('latif-bw'), m('fest-wave')];
