'use server';
/**
 * @fileOverview An AI agent for generating reading passages.
 *
 * - generateReadingPassage - A function that generates reading sentences on a given topic.
 * - GenerateReadingPassageInput - The input type for the generateReadingPassage function.
 * - GenerateReadingPassageOutput - The return type for the generateReadingPassage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateReadingPassageInputSchema = z.object({
  topic: z.string().describe('The topic for the reading passage.'),
});
export type GenerateReadingPassageInput = z.infer<typeof GenerateReadingPassageInputSchema>;

const GenerateReadingPassageOutputSchema = z.object({
  sentences: z.array(z.string()).length(10).describe('An array of 10 sentences on the given topic.'),
});
export type GenerateReadingPassageOutput = z.infer<typeof GenerateReadingPassageOutputSchema>;

export async function generateReadingPassage(input: GenerateReadingPassageInput): Promise<GenerateReadingPassageOutput> {
  return generateReadingPassageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateReadingPassagePrompt',
  input: {schema: GenerateReadingPassageInputSchema},
  output: {schema: GenerateReadingPassageOutputSchema},
  prompt: `You are a creative writer. Your task is to generate 10 distinct sentences on the given topic. Each sentence should be of a length that can be spoken in 5 to 10 seconds at a normal pace.

Topic: {{{topic}}}
`,
});

const generateReadingPassageFlow = ai.defineFlow(
  {
    name: 'generateReadingPassageFlow',
    inputSchema: GenerateReadingPassageInputSchema,
    outputSchema: GenerateReadingPassageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
