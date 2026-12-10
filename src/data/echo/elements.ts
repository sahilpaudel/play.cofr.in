import type { EchoPuzzle } from './types';

// [atomicNumber, symbol, name, plainType, everydayClue, extraClue]
type ElementTuple = readonly [number, string, string, string, string, string];

const ELEMENTS_RAW: ElementTuple[] = [
  [1, 'H', 'HYDROGEN', 'light colorless gas', 'Most abundant element in the universe, fueling stars like our Sun', 'Combines with oxygen to form ordinary liquid water'],
  [2, 'He', 'HELIUM', 'ultra-light gas', 'Safer lighter-than-air gas used to make party balloons float and voices squeak', 'Discovered in sunlight before anyone ever isolated it on Earth'],
  [3, 'Li', 'LITHIUM', 'lightweight silvery metal', 'Powers rechargeable batteries inside phones, laptops, and electric cars', 'The lightest solid metal on the periodic table'],
  [6, 'C', 'CARBON', 'nonmetal', 'Forms soft dark pencil graphite, glowing coal, and ultra-hard diamonds', 'Chemical backbone of all living plants, animals, and DNA'],
  [7, 'N', 'NITROGEN', 'colorless gas', 'Makes up roughly 78% of Earth’s breathable air', 'Liquid ultra-cold form creates instant smoky fog and freezes food rapidly'],
  [8, 'O', 'OXYGEN', 'colorless gas', 'Makes up 21% of Earth’s air and keeps humans, animals, and fires burning', 'Bonds with hydrogen to form water and forms Earth’s protective ozone layer'],
  [9, 'F', 'FLUORINE', 'reactive gas', 'Added in tiny safe amounts to toothpaste and tap water to protect tooth enamel', 'Helps make slick non-stick frying pan coatings'],
  [10, 'Ne', 'NEON', 'glowing gas', 'Glows bright orange-red inside classic buzzing storefront window signs', 'Noble gas famous for bright glowing street signs'],
  [11, 'Na', 'SODIUM', 'soft reactive metal', 'Joins with chlorine to form everyday kitchen table salt', 'Gives streetlamps a warm yellow-orange glow'],
  [12, 'Mg', 'MAGNESIUM', 'lightweight metal', 'Burns with a blinding white spark in emergency flares and fireworks', 'Vital mineral sitting at the center of green plant chlorophyll'],
  [13, 'Al', 'ALUMINUM', 'lightweight silvery metal', 'Rolled thin into shiny kitchen foil, soda cans, and lightweight airplane skins', 'Most abundant metal in Earth’s crust'],
  [14, 'Si', 'SILICON', 'crystalline element', 'Forms beach quartz sand and ultra-pure wafers inside every computer microchip', 'Name inspired the famous California tech hub Silicon Valley'],
  [15, 'P', 'PHOSPHORUS', 'reactive element', 'Used on matchbox striking strips and vital for human bones and DNA', 'Glows softly in the dark in its waxy white form'],
  [16, 'S', 'SULFUR', 'bright yellow solid', 'Forms bright yellow crystals near volcanoes and gives rotten eggs their sharp smell', 'Key ingredient in traditional black gunpowder and vulcanized rubber'],
  [17, 'Cl', 'CHLORINE', 'yellow-green gas', 'Added to swimming pools and tap water to keep germs away', 'Pairs with sodium to form everyday table salt'],
  [18, 'Ar', 'ARGON', 'colorless gas', 'Third most common gas in Earth’s air, filling incandescent lightbulbs', 'Inert noble gas used inside double-pane insulated windows'],
  [19, 'K', 'POTASSIUM', 'vital mineral metal', 'Famous electrolyte mineral found abundantly in bananas, potatoes, and plant food', 'Its international chemical symbol comes from Latin kalium: K'],
  [20, 'Ca', 'CALCIUM', 'silvery mineral metal', 'Mineral essential for building strong human bones, teeth, seashells, and chalk', 'Makes limestone, marble, and dairy milk famously bone-strengthening'],
  [22, 'Ti', 'TITANIUM', 'strong lightweight metal', 'Prized for eyeglasses, golf clubs, spacecraft skins, and surgical joint implants', 'Nearly as strong as steel while staying roughly half as heavy and rustproof'],
  [24, 'Cr', 'CHROMIUM', 'shiny silvery metal', 'Gives mirror-bright car bumpers and stainless steel kitchenware their rustproof gleam', 'Gives deep red rubies and green emeralds their rich gem colors'],
  [26, 'Fe', 'IRON', 'magnetic metal', 'Magnetic metal used in cast-iron skillets, steel bridges, and Earth’s hot core', 'Carries oxygen inside human red blood cells and rusts orange when wet'],
  [27, 'Co', 'COBALT', 'hard metal', 'Creates famous deep royal-blue glass, porcelain glaze, and artist paint', 'Stabilizes modern rechargeable lithium-ion electric car batteries'],
  [28, 'Ni', 'NICKEL', 'silvery coin metal', 'Corrosion-proof metal minted into US five-cent coins and stainless steel', 'Magnetic metal sharing its name with a US five-cent coin'],
  [29, 'Cu', 'COPPER', 'reddish metal', 'Reddish metal woven into electrical home wires that turns green outdoors like the Statue of Liberty', 'Blends with tin to make Bronze Age tools and bells'],
  [30, 'Zn', 'ZINC', 'bluish-silver metal', 'Coats steel buckets and roofs against rust and appears in cold lozenges and sunscreen', 'Blends with copper to make bright golden brass'],
  [33, 'As', 'ARSENIC', 'toxic gray element', 'Notorious poison in classic mystery novels like Old Lace', 'Used today in tiny traces inside specialized LEDs and computer chips'],
  [47, 'Ag', 'SILVER', 'precious white metal', 'Precious gleaming metal awarded for second place at the Olympics and crafted into cutlery', 'Best conductor of heat and electricity, also used historically in mirrors and film'],
  [50, 'Sn', 'TIN', 'soft silvery metal', 'Historic metal used in food cans, toy soldiers, and bronze bells', 'Short 3-letter metallic element with chemical symbol Sn'],
  [53, 'I', 'IODINE', 'violet-black element', 'Added to table salt for thyroid health and used as an amber first-aid antiseptic', 'Turns directly into striking purple vapor when warmed'],
  [74, 'W', 'TUNGSTEN', 'ultra-tough gray metal', 'Withstands extreme heat inside glowing classic lightbulb filaments', 'Holds the highest melting point of any pure metal at over 3,400 degrees'],
  [78, 'Pt', 'PLATINUM', 'rare precious metal', 'Shiny precious white metal even rarer than gold, used in luxury rings and music awards', 'Key catalyst inside car exhaust systems to cut pollution'],
  [79, 'Au', 'GOLD', 'precious yellow metal', 'Precious gleaming yellow metal treasured for jewelry, coins, and first-place Olympic medals', 'Stamped as 24-karat bars and never rusts or tarnishes'],
  [80, 'Hg', 'MERCURY', 'liquid silver metal', 'Only metal liquid at room temperature, once filling classic glass fever thermometers', 'Shares its name with the closest planet to the Sun'],
  [82, 'Pb', 'LEAD', 'heavy soft metal', 'Ultra-heavy gray metal worn in dentist aprons to block X-rays', 'Pencils use graphite rather than this heavy metal, despite their common name'],
  [88, 'Ra', 'RADIUM', 'glowing radioactive metal', 'Discovered by Marie and Pierre Curie and once painted onto glow-in-the-dark watch dials', 'Radioactive glowing element isolated from tons of uranium ore'],
  [92, 'U', 'URANIUM', 'heavy radioactive fuel', 'Heavy radioactive metal fueling nuclear power plants and submarines', 'Named after the planet Uranus'],
  [94, 'Pu', 'PLUTONIUM', 'radioactive metal', 'Powers deep-space Voyager probes and Mars rovers far from sunlight', 'Named after dwarf planet Pluto'],
];

export const ELEMENT_ECHO_PUZZLES: EchoPuzzle[] = ELEMENTS_RAW.map(
  ([num, sym, name, plainType, everydayClue, extraClue]) => {
    const aliases = [name];
    if (name === 'ALUMINUM') aliases.push('ALUMINIUM');
    if (name === 'SULFUR') aliases.push('SULPHUR');
    return {
      answer: name,
      aliases,
      clues: [
        { text: `${everydayClue}.`, cost: 0 },
        { text: `Known as a ${plainType} - ${extraClue}.`, cost: 100 },
        { text: `Chemical element with international symbol "${sym}".`, cost: 100 },
        { text: `Atomic number ${num} on the periodic table.`, cost: 100 },
        { text: `${name.length === 8 || name.length === 11 ? 'An' : 'A'} ${name.length}-letter periodic element starting with "${name[0]}".`, cost: 100 },
      ],
    };
  },
);
