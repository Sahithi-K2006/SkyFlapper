// This is an auto-generated file from Firebase Studio.
'use server';

/**
 * @fileOverview Implements an AI tool to adjust game difficulty based on player performance in Sky Flapper.
 *
 * - `adjustDifficulty`: Adjusts the difficulty of the game based on the number of pipes passed.
 * - `AdjustDifficultyInput`: The input type for the `adjustDifficulty` function.
 * - `AdjustDifficultyOutput`: The return type for the `adjustDifficulty` function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AdjustDifficultyInputSchema = z.object({
  pipesPassed: z
    .number()
    .describe('The number of pipes the player has successfully passed.'),
  currentGapSize: z
    .number()
    .describe('The current size of the gap between the pipes.'),
});
export type AdjustDifficultyInput = z.infer<typeof AdjustDifficultyInputSchema>;

const AdjustDifficultyOutputSchema = z.object({
  newGapSize: z
    .number()
    .describe(
      'The new size of the gap between the pipes, adjusted based on player performance.'
    ),
});
export type AdjustDifficultyOutput = z.infer<typeof AdjustDifficultyOutputSchema>;

export async function adjustDifficulty(input: AdjustDifficultyInput): Promise<AdjustDifficultyOutput> {
  return adjustDifficultyFlow(input);
}

const adjustDifficultyPrompt = ai.definePrompt({
  name: 'adjustDifficultyPrompt',
  input: { schema: AdjustDifficultyInputSchema },
  output: { schema: AdjustDifficultyOutputSchema },
  prompt: `You are an expert game designer, tasked with adjusting the difficulty of the Sky Flapper game.

The game's difficulty is controlled by the size of the gap between the pipes.

You should automatically adjust the gap size based on the player's performance, according to the number of pipes they have passed.

After every 5 successful passes of pipes, reduce the gap size by a small increment to incrementally increase difficulty.
If difficulty reaches max, then leave the difficulty as is and do not reduce the gap size any more.

Current pipes passed: {{{pipesPassed}}}
Current gap size: {{{currentGapSize}}}

Consider these constraints:
- Reduce the gap size by 5 units after every 5 pipes passed.
- The gap size should never be less than 100.
- You must always respond with the new gap size.
`,
});

const adjustDifficultyFlow = ai.defineFlow(
  {
    name: 'adjustDifficultyFlow',
    inputSchema: AdjustDifficultyInputSchema,
    outputSchema: AdjustDifficultyOutputSchema,
  },
  async input => {
    let { currentGapSize, pipesPassed } = input;

    if (pipesPassed > 0 && pipesPassed % 5 === 0) {
      currentGapSize -= 5;
      currentGapSize = Math.max(100, currentGapSize);
    }

    return {
      newGapSize: currentGapSize,
    };
  }
);
