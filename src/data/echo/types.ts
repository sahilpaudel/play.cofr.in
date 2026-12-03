export interface EchoClue {
  text: string;
  cost: number;
}

export interface EchoPuzzle {
  answer: string;
  aliases: string[];
  clues: [EchoClue, EchoClue, EchoClue, EchoClue, EchoClue];
}
