'use server';
/**
 * @fileOverview An AI agent for generating sentences for a listening exercise.
 *
 * - generateListeningSentences - A function that generates two sentences of specific lengths.
 * - GenerateListeningSentencesOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateListeningSentencesOutputSchema = z.object({
  sentences: z.array(z.string()).length(2).describe('An array of 2 sentences.'),
});
export type GenerateListeningSentencesOutput = z.infer<typeof GenerateListeningSentencesOutputSchema>;

export async function generateListeningSentences(): Promise<GenerateListeningSentencesOutput> {
  return generateListeningSentencesFlow();
}

const prompt = ai.definePrompt({
  name: 'generateListeningSentencesPrompt',
  output: {schema: GenerateListeningSentencesOutputSchema},
  prompt: `You are a creative writer. Your task is to generate two distinct sentences on a general knowledge topic.

- The first sentence should be simple and take about 5 seconds to read aloud (approximately 10-15 words).
- The second sentence should be more complex and take between 7 to 11 seconds to read aloud (approximately 20-30 words).
`,
});

const generateListeningSentencesFlow = ai.defineFlow(
  {
    name: 'generateListeningSentencesFlow',
    outputSchema: GenerateListeningSentencesOutputSchema,
  },
  async () => {
    const {output} = await prompt({});
    return output!;
  }
);
