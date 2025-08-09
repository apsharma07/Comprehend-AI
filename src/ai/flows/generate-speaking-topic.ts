
'use server';
/**
 * @fileOverview An AI agent for generating speaking topics.
 *
 * - generateSpeakingTopic - A function that generates a random speaking topic.
 * - GenerateSpeakingTopicOutput - The return type for the generateSpeakingTopic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSpeakingTopicInputSchema = z.object({
  seed: z.string().describe('A random string to ensure uniqueness.'),
});
export type GenerateSpeakingTopicInput = z.infer<typeof GenerateSpeakingTopicInputSchema>;


const GenerateSpeakingTopicOutputSchema = z.object({
  topic: z.string().describe('A random, interesting topic for a short speech.'),
});
export type GenerateSpeakingTopicOutput = z.infer<typeof GenerateSpeakingTopicOutputSchema>;

export async function generateSpeakingTopic(input: GenerateSpeakingTopicInput): Promise<GenerateSpeakingTopicOutput> {
  return generateSpeakingTopicFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSpeakingTopicPrompt',
  input: { schema: GenerateSpeakingTopicInputSchema },
  output: {schema: GenerateSpeakingTopicOutputSchema},
  prompt: `You are an expert curriculum developer for a public speaking course. Your task is to generate one thought-provoking and engaging topic suitable for a 1-minute impromptu speech for an adult learner. The topic should be open-ended and encourage creative thinking. Avoid simple, one-word answers. The provided seed is for uniqueness and should not be part of the topic: {{{seed}}}`,
});

const generateSpeakingTopicFlow = ai.defineFlow(
  {
    name: 'generateSpeakingTopicFlow',
    inputSchema: GenerateSpeakingTopicInputSchema,
    outputSchema: GenerateSpeakingTopicOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
