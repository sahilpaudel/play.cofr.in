export interface PregnancySymptom {
  id: string;
  label: string;
  points: number;
  inDefaultGrid: boolean;
  note: string;
}

export const PREGNANCY_SYMPTOMS: PregnancySymptom[] = [
  // Default 5x5 Bingo Board (25 hallmark & common pregnancy symptoms)
  { id: 'missed-period', label: 'Missed Period', points: 35, inDefaultGrid: true, note: 'Period is late compared to your usual cycle' },
  { id: 'morning-nausea', label: 'Morning Sickness', points: 30, inDefaultGrid: true, note: 'Queasiness or nausea morning, noon, or night' },
  { id: 'tender-breasts', label: 'Tender Breasts', points: 25, inDefaultGrid: true, note: 'Sore, heavy, or noticeably sensitive chest' },
  { id: 'sudden-fatigue', label: 'Sudden Fatigue', points: 25, inDefaultGrid: true, note: 'Wiped out even after normal sleep' },
  { id: 'frequent-pee', label: 'Frequent Bathroom Trips', points: 25, inDefaultGrid: true, note: 'Peeing way more often than usual' },

  { id: 'super-smell', label: 'Super Smell', points: 25, inDefaultGrid: true, note: 'Everyday scents suddenly feel overwhelming' },
  { id: 'food-aversions', label: 'Food Aversions', points: 25, inDefaultGrid: true, note: 'Favorite foods suddenly make your stomach turn' },
  { id: 'wild-cravings', label: 'Random Cravings', points: 20, inDefaultGrid: true, note: 'Specific snacks or combos out of nowhere' },
  { id: 'implantation-spot', label: 'Light Spotting', points: 30, inDefaultGrid: true, note: 'Brief pink or brown spotting before period due date' },
  { id: 'mild-cramps', label: 'Mild Cramping', points: 20, inDefaultGrid: true, note: 'Light pulling or fluttery lower belly cramps' },

  { id: 'bloating', label: 'Extra Bloating', points: 15, inDefaultGrid: true, note: 'Jeans feel tight earlier than expected' },
  { id: 'mood-swings', label: 'Mood Swings', points: 15, inDefaultGrid: true, note: 'Sudden highs, lows, or tearing up easily' },
  { id: 'faint-test-line', label: 'Squinter Test Line', points: 40, inDefaultGrid: true, note: 'Very faint second line or questioning a strip' },
  { id: 'metallic-taste', label: 'Metallic Taste', points: 25, inDefaultGrid: true, note: 'Coin-like or strange taste in your mouth' },
  { id: 'heartburn', label: 'Sudden Heartburn', points: 20, inDefaultGrid: true, note: 'Acid reflux after normal mild meals' },

  { id: 'dizzy-spells', label: 'Lightheaded Spells', points: 20, inDefaultGrid: true, note: 'Brief dizziness when standing up quickly' },
  { id: 'high-bbt', label: 'Elevated Temp', points: 30, inDefaultGrid: true, note: 'Basal temperature stayed high past 14 days' },
  { id: 'darker-areolas', label: 'Darker Areolas', points: 25, inDefaultGrid: true, note: 'Noticeable color or bump changes around nipples' },
  { id: 'vivid-dreams', label: 'Vivid Dreams', points: 15, inDefaultGrid: true, note: 'Wildly detailed or intense dreams every night' },
  { id: 'stuffy-nose', label: 'Stuffy Nose', points: 15, inDefaultGrid: true, note: 'Unexplained congestion without a cold' },

  { id: 'constipation', label: 'Slow Digestion', points: 15, inDefaultGrid: true, note: 'Backed up or sluggish digestion' },
  { id: 'lower-backache', label: 'Lower Backache', points: 15, inDefaultGrid: true, note: 'Dull ache in your lower back' },
  { id: 'headaches', label: 'Tension Headaches', points: 15, inDefaultGrid: true, note: 'Hormone-style dull headaches' },
  { id: 'out-of-breath', label: 'Short of Breath', points: 20, inDefaultGrid: true, note: 'Winded faster walking up normal stairs' },
  { id: 'excess-saliva', label: 'Extra Saliva', points: 20, inDefaultGrid: true, note: 'Mouth producing noticeably more saliva' },

  // Extra 15 common pregnancy symptoms below the 5x5 grid (+Points checklist)
  { id: 'coffee-ick', label: 'Coffee Suddenly Gross', points: 25, inDefaultGrid: false, note: 'Your go-to morning cup smells or tastes wrong' },
  { id: 'late-hunger', label: 'Midnight Hunger', points: 15, inDefaultGrid: false, note: 'Waking up hungry or needing constant small snacks' },
  { id: 'extra-thirst', label: 'Always Thirsty', points: 15, inDefaultGrid: false, note: 'Cannot seem to drink enough cold water' },
  { id: 'discharge-up', label: 'More Discharge', points: 20, inDefaultGrid: false, note: 'Increased milky white cervical mucus' },
  { id: 'breast-tingle', label: 'Breast Tingling', points: 20, inDefaultGrid: false, note: 'Prickly or full sensation in breasts' },
  { id: 'nap-crash', label: '3 PM Nap Crash', points: 15, inDefaultGrid: false, note: 'Cannot keep eyes open mid-afternoon' },
  { id: 'commercial-tears', label: 'Crying at Ads', points: 15, inDefaultGrid: false, note: 'Emotional over tiny videos, pets, or songs' },
  { id: 'gas-gurgles', label: 'Stomach Gurgles & Gas', points: 15, inDefaultGrid: false, note: 'Noisy stomach or extra gas' },
  { id: 'motion-sick', label: 'Car / Screen Nausea', points: 20, inDefaultGrid: false, note: 'Queasy scrolling your phone or riding as passenger' },
  { id: 'sensitive-gums', label: 'Sensitive Gums', points: 20, inDefaultGrid: false, note: 'Gums bleed more easily when brushing' },
  { id: 'skin-breakout', label: 'Sudden Breakouts', points: 15, inDefaultGrid: false, note: 'Unexpected chin or jawline pimples' },
  { id: 'hot-cold-flashes', label: 'Hot or Cold Flashes', points: 15, inDefaultGrid: false, note: 'Sudden warmth or chills out of sync with the room' },
  { id: 'leg-cramps', label: 'Night Leg Cramps', points: 15, inDefaultGrid: false, note: 'Sudden calf tightness stretching in bed' },
  { id: 'smell-fridge', label: 'Fridge Smells Toxic', points: 20, inDefaultGrid: false, note: 'Opening the fridge triggers instant gagging' },
  { id: 'vivid-glow', label: 'Flushed / Glowing Skin', points: 15, inDefaultGrid: false, note: 'Rosier cheeks or someone said you look different' },
];

export const SYMPTOM_BY_ID: ReadonlyMap<string, PregnancySymptom> = new Map(
  PREGNANCY_SYMPTOMS.map((s) => [s.id, s]),
);

export const DEFAULT_GRID_IDS: string[] = PREGNANCY_SYMPTOMS.filter((s) => s.inDefaultGrid).map(
  (s) => s.id,
);
