'use server';
/**
 * @fileOverview An AI agent for generating reading passages.
 *
 * - generateReadingPassage - A function that generates a reading passage on a given topic.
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
  title: z.string().describe('The title of the reading passage.'),
  passage: z.string().describe('The generated reading passage.'),
});
export type GenerateReadingPassageOutput = z.infer<typeof GenerateReadingPassageOutputSchema>;

export async function generateReadingPassage(input: GenerateReadingPassageInput): Promise<GenerateReadingPassageOutput> {
  return generateReadingPassageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateReadingPassagePrompt',
  input: {schema: GenerateReadingPassageInputSchema},
  output: {schema: GenerateReadingPassageOutputSchema},
  prompt: `You are a creative writer. Your task is to generate a short reading passage (about 4 paragraphs) on the given topic.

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
