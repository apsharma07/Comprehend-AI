'use server';
/**
 * @fileOverview An AI agent for generating speaking topics.
 *
 * - generateSpeakingTopic - A function that generates a random speaking topic.
 * - GenerateSpeakingTopicOutput - The return type for the generateSpeakingTopic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSpeakingTopicOutputSchema = z.object({
  topic: z.string().describe('A random, interesting topic for a short speech.'),
});
export type GenerateSpeakingTopicOutput = z.infer<typeof GenerateSpeakingTopicOutputSchema>;

export async function generateSpeakingTopic(): Promise<GenerateSpeakingTopicOutput> {
  return generateSpeakingTopicFlow({});
}

const prompt = ai.definePrompt({
  name: 'generateSpeakingTopicPrompt',
  output: {schema: GenerateSpeakingTopicOutputSchema},
  prompt: `You are a creative assistant. Your task is to generate one random, interesting topic suitable for a 1-minute speech.`,
});

const generateSpeakingTopicFlow = ai.defineFlow(
  {
    name: 'generateSpeakingTopicFlow',
    outputSchema: GenerateSpeakingTopicOutputSchema,
  },
  async () => {
    const {output} = await prompt({});
    return output!;
  }
);
