/**
 * Francie pro Kiki – data pro slepou mapu
 * Souřadnice odpovídají SVG viewBox "0 0 492 543" (img/france.svg)
 * Formát: { id, name, nameFr, coords: [x, y], category }
 */
const FRANCE_MAP_DATA = [
  // Města
  { id: 'paris', name: 'Paříž', nameFr: 'Paris', coords: [255, 200], category: 'city' },
  { id: 'lyon', name: 'Lyon', nameFr: 'Lyon', coords: [358, 358], category: 'city' },
  { id: 'marseille', name: 'Marseille', nameFr: 'Marseille', coords: [378, 468], category: 'city' },
  { id: 'bordeaux', name: 'Bordeaux', nameFr: 'Bordeaux', coords: [198, 405], category: 'city' },
  { id: 'lille', name: 'Lille', nameFr: 'Lille', coords: [268, 98], category: 'city' },
  { id: 'toulouse', name: 'Toulouse', nameFr: 'Toulouse', coords: [288, 438], category: 'city' },
  { id: 'strasbourg', name: 'Štrasburk', nameFr: 'Strasbourg', coords: [420, 218], category: 'city' },
  { id: 'nantes', name: 'Nantes', nameFr: 'Nantes', coords: [168, 338], category: 'city' },
  { id: 'nice', name: 'Nice', nameFr: 'Nice', coords: [408, 498], category: 'city' },
  { id: 'montpellier', name: 'Montpellier', nameFr: 'Montpellier', coords: [338, 452], category: 'city' },
  { id: 'rennes', name: 'Rennes', nameFr: 'Rennes', coords: [178, 288], category: 'city' },
  { id: 'reims', name: 'Remeš', nameFr: 'Reims', coords: [288, 168], category: 'city' },
  // Řeky (bod na mapě – ústí nebo charakteristické místo)
  { id: 'seine', name: 'Seina', nameFr: 'Seine', coords: [248, 205], category: 'river' },
  { id: 'loire', name: 'Loira', nameFr: 'Loire', coords: [208, 358], category: 'river' },
  { id: 'garonne', name: 'Garonna', nameFr: 'Garonne', coords: [198, 425], category: 'river' },
  { id: 'rhone', name: 'Rhôna', nameFr: 'Rhône', coords: [358, 425], category: 'river' },
  { id: 'rhin', name: 'Rýn', nameFr: 'Rhin', coords: [428, 225], category: 'river' },
  { id: 'somme', name: 'Somme', nameFr: 'Somme', coords: [268, 125], category: 'river' },
  { id: 'moselle', name: 'Mosela', nameFr: 'Moselle', coords: [418, 238], category: 'river' },
  { id: 'lot', name: 'Lot', nameFr: 'Lot', coords: [228, 418], category: 'river' },
  // Pohoří (zástupný bod)
  { id: 'montblanc', name: 'Mont Blanc (Alpy)', nameFr: 'Mont Blanc', coords: [388, 368], category: 'mountain' },
  { id: 'pyrenees', name: 'Pyreneje', nameFr: 'Pyrénées', coords: [278, 508], category: 'mountain' },
  { id: 'massifcentral', name: 'Massif Central', nameFr: 'Massif Central', coords: [298, 368], category: 'mountain' },
  { id: 'vosges', name: 'Vogézy', nameFr: 'Vosges', coords: [408, 198], category: 'mountain' },
  { id: 'jura', name: 'Jura', nameFr: 'Jura', coords: [388, 332], category: 'mountain' },
  { id: 'alpes', name: 'Alpy', nameFr: 'Alpes', coords: [378, 385], category: 'mountain' },
];

/** Vrátí položky podle kategorie: 'city' | 'river' | 'mountain' | null = všechny */
function getItemsByCategory(category) {
  if (!category) return [...FRANCE_MAP_DATA];
  return FRANCE_MAP_DATA.filter((item) => item.category === category);
}

/** Zamíchá pole (Fisher–Yates) */
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
