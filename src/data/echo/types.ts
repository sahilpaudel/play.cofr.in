export interface EchoClue {
  text: string;
  cost: number;
}

export interface EchoPuzzle {
  answer: string;
  aliases: string[];
  clues: [EchoClue, EchoClue, EchoClue, EchoClue, EchoClue];
}

export type CompactEchoTuple = readonly [string, string[], string, string, string, string, string];

export function buildEchoFromTuples(rows: readonly CompactEchoTuple[]): EchoPuzzle[] {
  const seen = new Set<string>();
  const list: EchoPuzzle[] = [];
  for (const [answer, aliases, c1, c2, c3, c4, c5] of rows) {
    const key = answer.trim().toUpperCase();
    if (seen.has(key)) continue;
    seen.add(key);
    list.push({
      answer,
      aliases,
      clues: [
        { text: c1, cost: 0 },
        { text: c2, cost: 100 },
        { text: c3, cost: 100 },
        { text: c4, cost: 100 },
        { text: c5, cost: 100 },
      ],
    });
  }
  return list;
}
