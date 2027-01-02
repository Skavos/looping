// The museum: every world is one painting, all of them free to use (CC0 or public domain). In the order of WORLDS (levels.js); new ones only at the end.
// a, b: which part is seen at the start and at the end of a track (shares of the picture); part: how much of its width is seen; tone: its mean colour, shown until it is there
const met = (id, ...q) => [...q, 'Metropolitan Museum of Art', `https://www.metmuseum.org/art/collection/search/${id}`];
const saam = (id, ...q) => [...q, 'Smithsonian American Art Museum', `https://www.si.edu/object/${id}`];
const pic = (id, tone, a, b, part, [artist, title, year, from, link], night = false) => ({ id, tone, a, b, part, artist, title, year, from, link, night });
export const GALLERY = [
  pic('canyon', '#60553d', [0.3, 0.42], [0.7, 0.42], 0.68, saam('saam_1936.12.4', 'Thomas Moran', 'Felsen am oberen Colorado', '1882')),
  pic('dschungel', '#3f5150', [0.32, 0.4], [0.68, 0.45], 0.7, met(438822, 'Henri Rousseau', 'Mahlzeit des Löwen', 'um 1907')),
  pic('antarktis', '#c4b59d', [0.4, 0.5], [0.62, 0.5], 0.8, met(56682, 'Utagawa Hiroshige', 'Kiso-Schlucht im Schnee', '1857')),
  pic('hoehle', '#4c4531', [0.36, 0.45], [0.64, 0.45], 0.7, met(436023, 'Gustave Courbet', 'Die Quelle der Loue', '1864'), true),
  pic('all', '#a9afa8', [0.36, 0.4], [0.64, 0.45], 0.7, met(459189, 'Henri-Edmond Cross', 'Landschaft mit Sternen', 'um 1905')),
  pic('zimmer', '#634c22', [0.36, 0.45], [0.64, 0.5], 0.7, met(11081, 'Edward Hicks', 'Das Friedensreich', 'um 1830')),
  pic('kueche', '#607d78', [0.36, 0.5], [0.64, 0.5], 0.7, met(435882, 'Paul Cézanne', 'Stillleben mit Äpfeln und Primeln', 'um 1890')),
  pic('nacht', '#543f24', [0.36, 0.45], [0.64, 0.45], 0.7, met(438417, 'Caspar David Friedrich', 'Zwei Männer in Betrachtung des Mondes', 'um 1825'), true),
  pic('neon', '#404856', [0.5, 0.75], [0.5, 0.35], 1, saam('saam_1972.82', 'Joseph Stella', 'Hafen der Großstadt', 'um 1935'), true),
  pic('jahrmarkt', '#504546', [0.36, 0.5], [0.64, 0.5], 0.7, met(437654, 'Georges Seurat', 'Zirkusparade', '1887'), true),
  pic('wasser', '#c0c2b7', [0.36, 0.5], [0.62, 0.55], 0.72, met(45434, 'Katsushika Hokusai', 'Die große Welle vor Kanagawa', 'um 1830')),
  pic('wolken', '#848b73', [0.36, 0.4], [0.64, 0.45], 0.7, met(436535, 'Vincent van Gogh', 'Weizenfeld mit Zypressen', '1889')),
  pic('spuk', '#2a2c2d', [0.34, 0.5], [0.6, 0.5], 0.72, met(435683, 'Arnold Böcklin', 'Die Toteninsel', '1880'), true),
  pic('zucker', '#beb6c3', [0.36, 0.5], [0.64, 0.5], 0.7, met(437122, 'Claude Monet', 'Heuhaufen im Schnee', '1891')),
  pic('bau', '#c6b497', [0.36, 0.45], [0.64, 0.5], 0.72, met(55225, 'Katsushika Hokusai', 'Tatekawa in Honjō', 'um 1830')),
  pic('suedsee', '#a3a8a3', [0.36, 0.45], [0.64, 0.45], 0.7, met(11147, 'Winslow Homer', 'Eine Mauer in Nassau', '1898')),
  pic('block', '#c2b197', [0.36, 0.55], [0.64, 0.5], 0.7, met(336318, 'Vincent van Gogh', 'Straße in Saintes-Maries', '1888')),
  pic('flipper', '#77807c', [0.5, 0.75], [0.5, 0.3], 1, saam('saam_1986.92.103', 'Stuart Walker', 'Komposition Nr. 61', '1939')),
  pic('tafel', '#5d594e', [0.27, 0.5], [0.73, 0.5], 0.5, met(44919, 'Itō Jakuchū', 'Flussfahrt', 'um 1767'), true),
  pic('regenbogen', '#635441', [0.36, 0.45], [0.66, 0.5], 0.66, met(10480, 'Frederic Edwin Church', 'Die Ägäis', 'um 1877')),
  pic('bergsee', '#808274', [0.36, 0.42], [0.64, 0.5], 0.7, met(10154, 'Albert Bierstadt', 'Die Rocky Mountains', '1863')),
  pic('lagune', '#afb2a5', [0.36, 0.5], [0.64, 0.55], 0.7, met(437853, 'William Turner', 'Venedig, von der Santa Maria della Salute aus', 'um 1835')),
  pic('engel', '#8d8581', [0.4, 0.4], [0.62, 0.36], 0.76, ['Alexandre Cabanel', 'Der gefallene Engel', '1847', 'Musée Fabre, Montpellier', 'https://archive.org/details/alexandre-cabanel-lucifer']),
  pic('toledo', '#39453d', [0.4, 0.36], [0.62, 0.4], 0.8, met(436575, 'El Greco', 'Ansicht von Toledo', 'um 1600'), true),
  pic('stier', '#917e5c', [0.36, 0.5], [0.64, 0.5], 0.7, met(436554, 'Francisco de Goya', 'Stierkampf in geteilter Arena', '1816')),
  pic('komposition', '#b8ab99', [0.34, 0.45], [0.66, 0.5], 0.7, ['Wassily Kandinsky', 'Komposition 8', '1923', 'Solomon R. Guggenheim Museum, New York, Foto: Xyxyzyz', 'https://commons.wikimedia.org/wiki/File:Kandinsky_-_Composition_8,_July_1923.jpg']),
];
export const CREAM = '#fdf6e4'; // the pale edge around everything that moves
export const fileOf = world => `art/${GALLERY[world].id}.webp`, smallOf = world => `art/klein/${GALLERY[world].id}.webp`;
