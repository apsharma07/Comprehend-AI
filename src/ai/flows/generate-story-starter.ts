'use server';
/**
 * @fileOverview An AI agent for generating story starter sentences.
 *
 * - generateStoryStarter - A function that generates a random story starter.
 * - GenerateStoryStarterOutput - The return type for the generateStoryStarter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStoryStarterOutputSchema = z.object({
  sentence: z.string().describe('A random, intriguing sentence to start a story.'),
});
export type GenerateStoryStarterOutput = z.infer<typeof GenerateStoryStarterOutputSchema>;

export async function generateStoryStarter(): Promise<GenerateStoryStarterOutput> {
  return generateStoryStarterFlow({});
}

const prompt = ai.definePrompt({
  name: 'generateStoryStarterPrompt',
  output: {schema: GenerateStoryStarterOutputSchema},
  prompt: `You are a creative writer. Generate one random, intriguing sentence that can be used as a starter for a creative writing exercise.`,
});

const generateStoryStarterFlow = ai.defineFlow(
  {
    name: 'generateStoryStarterFlow',
    outputSchema: GenerateStoryStarterOutputSchema,
  },
  async () => {
    const {output} = await prompt({});
    return output!;
  }
);
