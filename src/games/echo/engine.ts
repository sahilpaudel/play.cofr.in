import { ANIMALS_AND_NATURE_ECHO_PUZZLES } from '../../data/echo/animalsAndNature';
import { CITIES_AND_STATES_ECHO_PUZZLES } from '../../data/echo/citiesAndStates';
import { COSMOS_ARTS_AND_TERMS_ECHO_PUZZLES } from '../../data/echo/cosmosArtsAndTerms';
import { COUNTRY_ECHO_PUZZLES } from '../../data/echo/countries';
import { CULTURE_AND_PEOPLE_ECHO_PUZZLES } from '../../data/echo/cultureAndPeople';
import { UNIQUE_CURATED_ECHO } from '../../data/echo/curated';
import { ELEMENT_ECHO_PUZZLES } from '../../data/echo/elements';
import { EVERYDAY_AND_FOODS_ECHO_PUZZLES } from '../../data/echo/everydayAndFoods';
import { NATURE_WORLD_ECHO_PUZZLES } from '../../data/echo/natureAndWorld';
import { PACK6_GEO_ECHO_PUZZLES } from '../../data/echo/pack6GeographyAndPlaces';
import { PACK7_ECHO_PUZZLES } from '../../data/echo/pack7ScienceNatureAndCulture';
import { PACK8_BONUS_ECHO_PUZZLES } from '../../data/echo/pack8BonusConcepts';
import { PACK9_EVERYDAY_POPULAR_PUZZLES } from '../../data/echo/pack9EverydayPopular';
import { SCIENCE_AND_SPACE_ECHO_PUZZLES } from '../../data/echo/scienceAndSpace';
import type { EchoPuzzle } from '../../data/echo/types';
import { WORLD_CITIES_PACK2_ECHO_PUZZLES } from '../../data/echo/worldCitiesPack2';
import { WORLD_PLACES_PACK3_ECHO_PUZZLES } from '../../data/echo/worldPlacesPack3';
import { WORLD_WONDERS_AND_DAILY_ECHO_PUZZLES } from '../../data/echo/worldWondersAndDaily';
import { dailyPickIndex } from '../../lib/rng';

export type { EchoClue, EchoPuzzle } from '../../data/echo/types';

const CLUE_COST_SCHEDULE = [0, 100, 100, 100, 100] as const;

// Filter out overly niche trivia, microstates, regional towns, and specialist jargon
// so everyday players recognize the vast majority of daily ECHO answers.
const OBSCURE_EXCLUDE = new Set([
  'THEREMIN', 'SEXTANT', 'ASTROLABE', 'CHRONOMETER', 'GYROCOMPASS', 'HERBARIUM',
  'SOLILOQUY', 'ENTROPY', 'SYNAPSE', 'ISOTOPE', 'RESONANCE', 'OSMOSIS',
  'CATALYST', 'GRAVITATIONAL WAVE', 'PULSAR', 'DOPPLER EFFECT', 'GRAPHENE',
  'STALACTITE', 'STALAGMITE', 'PERMAFROST', 'WATERSHED', 'CARTOGRAPHY',
  'ANEMOMETER', 'HYGROMETER', 'SEMAPHORE', 'CENTRIFUGE', 'BURETTE', 'SOLENOID',
  'OSCILLOSCOPE', 'DIODE', 'GALVANIZATION', 'QUARK', 'NEUTRINO', 'ANTIMATTER',
  'SUPERCONDUCTOR', 'VISCOSITY', 'DIFFRACTION', 'REFRACTION', 'THERMODYNAMICS',
  'CONVECTION', 'JOULE', 'AMPERE', 'CRANKSHAFT', 'CALDERA', 'KILN', 'ALMANAC',
  'OBELISK', 'TRITON', 'DEIMOS', 'CHARON', 'PHOBOS', 'CALLISTO', 'CERES',
  'CANOPUS', 'ALTAIR', 'ARCTURUS', 'SPICA', 'ALDEBARAN', 'RIGEL', 'ANTARES',
  'VEGA', 'LYRA', 'CYGNUS', 'DRACO', 'URSA MINOR', 'CAPRICORNUS',
  'PERIDOT', 'TRILOBITE', 'AMMONITE', 'CAMPANILE', 'CHALET', 'MOKA POT',
  'TANGRAM', 'CATAMARAN', 'DOT MATRIX', 'KILOWATT HOUR', 'WATERMARK',
  'OKAPI', 'TAPIR', 'PROBOSCIS MONKEY', 'MANDRILL', 'SAILFISH', 'AXOLOTL',
  'LEEK', 'FENNEL', 'ARTICHOKE', 'BRIOCHE', 'LENTIL',
  'FARO', 'YORK', 'AARHUS', 'PLOVDIV', 'KAZAN', 'CURITIBA', 'RECIFE', 'CATANIA',
  'TACOMA', 'MERIDA', 'PUEBLA', 'AVIGNON', 'CHISINAU', 'ODESA', 'LVIV', 'MINSK',
  'GRAZ', 'BASEL', 'BILBAO', 'LJUBLJANA', 'BRATISLAVA', 'GDANSK', 'USHUAIA',
  'CARTAGENA', 'CORDOBA', 'COIMBRA', 'TOLEDO', 'GENOA', 'SIENA', 'TURIN',
  'BOLOGNA', 'VERONA', 'PALERMO', 'VALENCIA', 'GRANADA', 'PORTO', 'BORDEAUX',
  'MARSEILLE', 'LYON', 'ANTWERP', 'BRUGES', 'ROTTERDAM', 'GOTHENBURG', 'BERGEN',
  'STRASBOURG', 'HEIDELBERG', 'NUREMBERG', 'LEIPZIG', 'DRESDEN', 'INNSBRUCK',
  'LUCERNE', 'LIVERPOOL', 'MANAUS', 'AREQUIPA', 'OAXACA', 'GUADALAJARA',
  'MENDOZA', 'SALVADOR', 'LA PAZ', 'MONTEVIDEO', 'QUEENSTOWN', 'BRITTANY',
  'CORNWALL', 'LAPLAND', 'ANATOLIA', 'SASKATCHEWAN', 'MANITOBA', 'NEWFOUNDLAND',
  'MADEIRA', 'AZORES', 'SARDINIA', 'CORSICA', 'TENERIFE', 'MALLORCA',
  'ASHEVILLE', 'BOULDER', 'TUCSON', 'CHARLESTON', 'SANTA FE', 'KEY WEST',
  'KIRIBATI', 'NAURU', 'TUVALU', 'PALAU', 'COMOROS', 'SAO TOME AND PRINCIPE',
  'CABO VERDE', 'BURKINA FASO', 'DJIBOUTI', 'ERITREA', 'ESWATINI', 'LESOTHO',
  'TIMOR LESTE', 'VANUATU', 'SURINAME', 'GUINEA BISSAU', 'EQUATORIAL GUINEA',
  'TOGO', 'BENIN', 'GABON', 'GAMBIA', 'BURUNDI', 'MAURITANIA', 'MALAWI',
  'TAJIKISTAN', 'TURKMENISTAN', 'KYRGYZSTAN', 'MOLDOVA', 'ANDORRA', 'SAN MARINO',
  'LIECHTENSTEIN', 'MESOPOTAMIA', 'CASSINI', 'DIDGERIDOO', 'CHINCHILLA',
]);

const JARGON_REPLACEMENTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bmustelid\b/gi, 'river and woodland mammal'],
  [/\bungulate\b/gi, 'hoofed animal'],
  [/\bmonotreme\b/gi, 'egg-laying mammal'],
  [/\bechinoderm\b/gi, 'spiny sea animal'],
  [/\bcartilaginous fish\b/gi, 'ocean fish'],
  [/\bbillfish\b/gi, 'fast ocean fish'],
  [/\bcamelid\b/gi, 'Andean wool animal'],
  [/\bcanid\b/gi, 'wild dog'],
  [/\bbovid\b/gi, 'horned herd animal'],
  [/\bequine\b/gi, 'wild horse'],
  [/\bsyconium fruit\b/gi, 'sweet orchard fruit'],
  [/\bendorheic basin\b/gi, 'landlocked inland sea'],
  [/\bG-type star\b/g, 'yellow star'],
  [/\bheliopause\b/gi, 'outer edge'],
  [/\bSyzygy alignment where\b/gi, 'Astronomical alignment when'],
  [/\ballyl isothiocyanate\b/gi, 'mustard-oil'],
  [/\bzooxanthellae\b/gi, 'symbiotic reef'],
];

function cleanClueLanguage(text: string): string {
  let out = text.replace(/\s*\u2014\s*/g, ' - ').trim();
  for (const [pattern, replacement] of JARGON_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function maskEchoAnswer(answer: string): string {
  const words = answer.trim().toUpperCase().split(/\s+/).filter(Boolean);
  const maskedWords = words.map((w) => {
    if (w.length <= 1) return '_';
    if (w.length <= 3) return `${w[0]} ${Array(w.length - 1).fill('_').join(' ')}`;
    return `${w[0]} ${Array(w.length - 2).fill('_').join(' ')} ${w[w.length - 1]}`;
  });
  const lengths = words.map((w) => w.length).join(', ');
  const suffix = words.length > 1 ? `${words.length} words: ${lengths}` : `${words[0]?.length || 0} letters`;
  return `${maskedWords.join('  ')} (${suffix})`;
}

function withPatternHint(summary: string, answer: string): string {
  const cleaned = cleanClueLanguage(summary).replace(/[.]+$/, '');
  const mask = maskEchoAnswer(answer);
  if (cleaned.includes('Pattern:')) return cleaned;
  return `${cleaned} [Pattern: ${mask}]`;
}

function shapeAccessibleClues(
  item: EchoPuzzle,
  mode: 'easyFirst' | 'categoryFirst' | 'textbookFirst' | 'geoCombined',
): [string, string, string, string, string] {
  const c = item.clues.map((clue) => cleanClueLanguage(clue.text)) as [
    string,
    string,
    string,
    string,
    string,
  ];

  if (mode === 'easyFirst') {
    return [c[0], c[1], c[2], c[3], withPatternHint(c[4], item.answer)];
  }

  if (mode === 'categoryFirst') {
    // [genericCategory, detail1, detail2, plainSummary, lengthHint]
    // Put engaging detail first, plain category + detail second, everyday summary third!
    const catClean = c[0].replace(/^(Category|Topic):\s*/i, '').replace(/\.$/, '');
    return [
      c[2],
      `${catClean}: ${c[1]}`,
      c[3],
      `${c[4].replace(/\.$/, '')} (${catClean}).`,
      withPatternHint(c[3], item.answer),
    ];
  }

  if (mode === 'geoCombined') {
    // [region/country, fact1, landmark/capital, capital/length, startsWith]
    const head = `${c[0].replace(/\.$/, '')} - ${c[1]}`;
    return [
      head,
      c[2],
      c[3],
      c[4],
      withPatternHint(c[2], item.answer),
    ];
  }

  // textbookFirst: c[0] was dense jargon/trivia; c[1..4] progress smoothly to everyday summary
  return [
    c[1],
    c[2],
    c[3],
    c[4],
    withPatternHint(c[4], item.answer),
  ];
}

// Iconic everyday & pop-culture items surfaced first across the initial months of play
const TIER1_PRIORITY_SET = new Set([
  'PIZZA', 'HAMBURGER', 'ICE CREAM', 'FRENCH FRIES', 'POPCORN', 'PANCAKE', 'DONUT',
  'CUPCAKE', 'COOKIE', 'SANDWICH', 'TACO', 'SUSHI', 'SPAGHETTI', 'RAMEN', 'COFFEE',
  'SMOOTHIE', 'MILKSHAKE', 'HOT DOG', 'CHOCOLATE', 'HONEY', 'BUTTER', 'CHEESE', 'BREAD',
  'WATERMELON', 'BANANA', 'STRAWBERRY', 'PINEAPPLE', 'APPLE', 'WATER', 'TOOTHBRUSH',
  'PILLOW', 'BLANKET', 'MIRROR', 'ELEVATOR', 'ESCALATOR', 'TRAFFIC LIGHT', 'PASSPORT',
  'SUITCASE', 'SUNGLASSES', 'WATCH', 'SNEAKERS', 'WALLET', 'KEYCHAIN', 'CALENDAR',
  'ENVELOPE', 'CANDLE', 'BATTERY', 'REMOTE CONTROL', 'TELEVISION', 'SMARTPHONE',
  'LAPTOP', 'BACKPACK', 'FLASHLIGHT', 'AIRPLANE', 'HELICOPTER', 'SUBWAY', 'FIRE TRUCK',
  'AMBULANCE', 'SCHOOL BUS', 'TAXI', 'BICYCLE', 'SKATEBOARD', 'ROCKET', 'EIFFEL TOWER',
  'STATUE OF LIBERTY', 'TAJ MAHAL', 'GREAT WALL', 'GRAND CANYON', 'NIAGARA FALLS',
  'MOUNT EVEREST', 'RAINBOW', 'VOLCANO', 'WATERFALL', 'THUNDERSTORM', 'EARTHQUAKE',
  'SNOWMAN', 'CAMPFIRE', 'DESERT', 'ISLAND', 'CHRISTMAS', 'HALLOWEEN', 'FIREWORKS',
  'BALLOON', 'BIRTHDAY CAKE', 'RAINCOAT', 'MONOPOLY', 'ROLLER COASTER', 'FERRIS WHEEL',
  'BOWLING', 'SOCCER', 'BASKETBALL', 'TENNIS', 'BASEBALL', 'GOLF', 'OLYMPICS', 'CHESS',
  'DETECTIVE', 'ASTRONAUT', 'FIREFIGHTER', 'DOCTOR', 'TEACHER', 'CHEF', 'PIRATE', 'DRAGON',
  'UNICORN', 'VAMPIRE', 'DINOSAUR', 'PENGUIN', 'KANGAROO', 'ELEPHANT', 'GIRAFFE',
  'DOLPHIN', 'HONEYBEE', 'SUNFLOWER', 'PALM TREE', 'CARROT', 'POTATO', 'TOMATO', 'LEMON',
  'PIANO', 'GUITAR', 'DRUMS', 'CAMERA', 'SCISSORS', 'PENCIL', 'SUN', 'MOON', 'EARTH',
  'WEDDING', 'GRADUATION', 'SUMMER', 'WINTER', 'LIBRARY', 'MUSEUM', 'ZOO', 'BAKERY',
  'AIRPORT', 'CINEMA', 'PHARMACY', 'SUPERMARKET', 'POST OFFICE', 'HOSPITAL', 'RESTAURANT',
  'COFFEE SHOP', 'TEETH', 'EYEBROW', 'FINGERPRINT', 'SHADOW', 'CLOUD', 'WIND', 'STARFISH',
  'JEANS', 'HOODIE', 'PAJAMAS', 'SLIPPERS', 'GLOVES', 'SCARF', 'BELT', 'TIE', 'CROWN',
  'CASTLE', 'TREASURE CHEST', 'SWIMMING POOL', 'ROLLER SKATES', 'SCOOTER', 'TRICYCLE',
  'HELMET', 'SEATBELT', 'STOP SIGN', 'BRIDGE', 'TUNNEL', 'SKYSCRAPER', 'BARN', 'TRACTOR',
  'PEACH', 'CHERRY', 'GRAPE', 'MANGO', 'CORN', 'ONION', 'GARLIC', 'DOG', 'CAT', 'HORSE',
  'COW', 'SHEEP', 'PIG', 'DUCK', 'CHICKEN', 'RABBIT', 'FROG', 'TURTLE', 'SNAKE', 'OWL',
  'EAGLE', 'PEACOCK', 'PARROT', 'SHARK', 'WHALE', 'SPIDER', 'ANT', 'CACTUS', 'MUSHROOM',
  'OAK TREE', 'ROSE', 'TULIP', 'PUMPKIN', 'ACORN', 'LEAF', 'FOSSIL', 'DIAMOND', 'PEARL',
  'TROPHY', 'MAP', 'GLOBE', 'CARNIVAL', 'PARADE', 'CIRCUS', 'MAGICIAN', 'MAGIC WAND',
  'CRYSTAL BALL', 'TREASURE MAP', 'LIGHTBULB', 'PIGGY BANK', 'SANTA CLAUS', 'TOOTH FAIRY',
  'SNOWFLAKE', 'ICICLE', 'SMORES', 'LEMONADE STAND', 'SANDCASTLE', 'SUNSCREEN', 'KITE',
  'PAPER AIRPLANE', 'YOYO', 'TEDDY BEAR', 'DOLLHOUSE', 'SEESAW', 'ICEBERG', 'STRAW',
  'NAPKIN', 'FORK', 'SPOON', 'CUTTING BOARD', 'FRYING PAN', 'TOASTER', 'OVEN', 'MUG',
  'DOORMAT', 'CURTAINS', 'COAT HANGER', 'BROOM', 'TRASH CAN', 'SOAP', 'TOWEL', 'BANDAGE',
  'GLASSES', 'BOOKMARK', 'DICTIONARY', 'NOTEBOOK', 'CHALK', 'CRAYON', 'CAMPING', 'FISHING',
  'GARDENING', 'BAKING', 'SWIMMING', 'SURFING', 'ICE SKATING', 'SNOWBOARDING', 'SKIING',
  'ROCK CLIMBING', 'YOGA', 'HIKING', 'STARGAZING', 'THUNDER', 'LIGHTNING', 'HURRICANE',
  'TORNADO', 'AVALANCHE', 'BUBBLE BATH', 'SMOKE ALARM', 'PADLOCK', 'TRAFFIC JAM',
  'BOARD GAME', 'CARD GAME', 'CHECKERS', 'DOMINOES', 'PINATA', 'CONFETTI', 'WHISTLE',
  'MEGAPHONE', 'DINNER', 'DESSERT', 'TEA', 'ORANGE JUICE', 'APPLE PIE', 'MILK',
  'WATER BOTTLE', 'RAIN BOOTS', 'LAWNMOWER', 'GARDEN HOSE', 'SPRINKLER', 'HAMMOCK',
  'MARSHMALLOW', 'CHALKBOARD', 'WHITEBOARD', 'LEAP YEAR', 'TIME ZONE', 'JUGGLING',
  'PAPER BOAT', 'SNOW ANGEL', 'BIRD FEEDER',
  'COMPASS', 'HOURGLASS', 'LIGHTHOUSE', 'ECLIPSE', 'GLACIER', 'TELESCOPE', 'MICROSCOPE',
  'VELCRO', 'ZIPPER', 'PARACHUTE', 'THERMOMETER', 'STETHOSCOPE', 'SOLAR SYSTEM', 'MILKY WAY',
  'GOLD', 'SILVER', 'OXYGEN', 'HELIUM', 'HYDROGEN', 'CARBON', 'IRON', 'COPPER', 'MERCURY',
  'JAPAN', 'FRANCE', 'ITALY', 'INDIA', 'BRAZIL', 'EGYPT', 'CANADA', 'AUSTRALIA', 'MEXICO',
  'SPAIN', 'GREECE', 'GERMANY', 'UNITED STATES', 'UNITED KINGDOM', 'PARIS', 'LONDON',
  'TOKYO', 'NEW YORK', 'ROME', 'CAIRO', 'SYDNEY', 'DUBAI', 'MARS', 'SATURN',
  'TIGER', 'LION', 'ZEBRA', 'KOALA', 'GORILLA', 'CHAMELEON', 'OCTOPUS', 'FLAMINGO',
  'ALBERT EINSTEIN', 'ISAAC NEWTON', 'MARIE CURIE', 'LEONARDO DA VINCI', 'WILLIAM SHAKESPEARE',
]);

function buildEchoBank(): { puzzles: EchoPuzzle[]; tier1Count: number } {
  const tagged: Array<{
    item: EchoPuzzle;
    mode: 'easyFirst' | 'categoryFirst' | 'textbookFirst' | 'geoCombined';
  }> = [
    ...PACK9_EVERYDAY_POPULAR_PUZZLES.map((item) => ({ item, mode: 'easyFirst' as const })),
    ...ELEMENT_ECHO_PUZZLES.map((item) => ({ item, mode: 'easyFirst' as const })),
    ...UNIQUE_CURATED_ECHO.map((item) => ({ item, mode: 'textbookFirst' as const })),
    ...COUNTRY_ECHO_PUZZLES.map((item) => ({ item, mode: 'geoCombined' as const })),
    ...NATURE_WORLD_ECHO_PUZZLES.map((item) => ({ item, mode: 'textbookFirst' as const })),
    ...CITIES_AND_STATES_ECHO_PUZZLES.map((item) => ({ item, mode: 'geoCombined' as const })),
    ...WORLD_CITIES_PACK2_ECHO_PUZZLES.map((item) => ({ item, mode: 'geoCombined' as const })),
    ...WORLD_PLACES_PACK3_ECHO_PUZZLES.map((item) => ({ item, mode: 'geoCombined' as const })),
    ...WORLD_WONDERS_AND_DAILY_ECHO_PUZZLES.map((item) => ({
      item,
      mode: item.clues[0].text.startsWith('Category:') ? ('categoryFirst' as const) : ('geoCombined' as const),
    })),
    ...SCIENCE_AND_SPACE_ECHO_PUZZLES.map((item) => ({ item, mode: 'textbookFirst' as const })),
    ...ANIMALS_AND_NATURE_ECHO_PUZZLES.map((item) => ({ item, mode: 'geoCombined' as const })),
    ...CULTURE_AND_PEOPLE_ECHO_PUZZLES.map((item) => ({ item, mode: 'textbookFirst' as const })),
    ...EVERYDAY_AND_FOODS_ECHO_PUZZLES.map((item) => ({ item, mode: 'categoryFirst' as const })),
    ...COSMOS_ARTS_AND_TERMS_ECHO_PUZZLES.map((item) => ({ item, mode: 'categoryFirst' as const })),
    ...PACK6_GEO_ECHO_PUZZLES.map((item) => ({ item, mode: 'geoCombined' as const })),
    ...PACK7_ECHO_PUZZLES.map((item) => ({ item, mode: 'categoryFirst' as const })),
    ...PACK8_BONUS_ECHO_PUZZLES.map((item) => ({
      item,
      mode: item.clues[0].text.startsWith('Category:') ? ('categoryFirst' as const) : ('textbookFirst' as const),
    })),
  ];

  const seen = new Set<string>();
  const tier1: EchoPuzzle[] = [];
  const tier2: EchoPuzzle[] = [];

  for (const { item, mode } of tagged) {
    const key = item.answer.trim().toUpperCase();
    if (seen.has(key) || OBSCURE_EXCLUDE.has(key)) continue;
    seen.add(key);

    const shaped = shapeAccessibleClues(item, mode);
    const puzzle: EchoPuzzle = {
      ...item,
      clues: [
        { text: shaped[0], cost: CLUE_COST_SCHEDULE[0] },
        { text: shaped[1], cost: CLUE_COST_SCHEDULE[1] },
        { text: shaped[2], cost: CLUE_COST_SCHEDULE[2] },
        { text: shaped[3], cost: CLUE_COST_SCHEDULE[3] },
        { text: shaped[4], cost: CLUE_COST_SCHEDULE[4] },
      ],
    };
    if (TIER1_PRIORITY_SET.has(key)) {
      tier1.push(puzzle);
    } else {
      tier2.push(puzzle);
    }
  }

  return {
    puzzles: [...tier1, ...tier2],
    tier1Count: tier1.length,
  };
}

const ECHO_BANK = buildEchoBank();
export const ECHO_PUZZLES: EchoPuzzle[] = ECHO_BANK.puzzles;

export function getDailyEchoPuzzle(dayIndex: number): EchoPuzzle {
  const tier1Count = ECHO_BANK.tier1Count;
  if (dayIndex >= 0 && dayIndex < tier1Count) {
    const idx = dailyPickIndex('echo-tier1-v3', tier1Count, dayIndex);
    return ECHO_PUZZLES[idx];
  }
  const tier2Len = ECHO_PUZZLES.length - tier1Count;
  if (tier2Len <= 0) {
    return ECHO_PUZZLES[dailyPickIndex('echo-tier1-v3', ECHO_PUZZLES.length, dayIndex)];
  }
  const normalizedTier2Day = dayIndex >= tier1Count ? dayIndex - tier1Count : dayIndex;
  const idx = tier1Count + dailyPickIndex('echo-tier2-v3', tier2Len, normalizedTier2Day);
  return ECHO_PUZZLES[idx];
}

export function computeEchoPoints(puzzle: EchoPuzzle, revealedCount: number): number {
  let spent = 0;
  const clamped = Math.min(puzzle.clues.length, Math.max(1, revealedCount));
  for (let i = 0; i < clamped; i++) {
    spent += puzzle.clues[i].cost;
  }
  return Math.max(50, 500 - spent);
}

function normalizeEchoText(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(THE|A|AN)\s+/, '');
}

function editDistanceOneOrZero(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let diffs = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      diffs++;
      if (diffs > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  if (i < a.length || j < b.length) diffs++;
  return diffs <= 1;
}

export function isEchoGuessCorrect(guess: string, puzzle: EchoPuzzle): boolean {
  const norm = normalizeEchoText(guess);
  if (!norm) return false;

  const accepted = [puzzle.answer, ...puzzle.aliases];
  return accepted.some((alias) => {
    const a = normalizeEchoText(alias);
    if (!a) return false;
    if (norm === a) return true;
    if (norm === `${a}S` || `${norm}S` === a) return true;
    // Allow 1-character typo tolerance only on longer words (>= 6 chars)
    if (a.length >= 6 && norm.length >= 6) {
      return editDistanceOneOrZero(norm, a);
    }
    return false;
  });
}
