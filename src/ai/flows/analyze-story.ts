'use server';
/**
 * @fileOverview An AI agent for analyzing a user's story.
 *
 * - analyzeStory - A function that handles the story analysis process.
 * - AnalyzeStoryInput - The input type for the analyzeStory function.
 * - AnalyzeStoryOutput - The return type for the analyzeStory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeStoryInputSchema = z.object({
  starter: z.string().describe('The starting sentence provided to the user.'),
  userStory: z.string().describe("The user's completed story."),
});
export type AnalyzeStoryInput = z.infer<typeof AnalyzeStoryInputSchema>;

const AnalyzeStoryOutputSchema = z.object({
  feedback: z.string().describe('Constructive feedback on the user\'s story, focusing on creativity, coherence, and writing style.'),
  score: z.number().describe('A score from 0 to 100 on the quality of the story.'),
});
export type AnalyzeStoryOutput = z.infer<typeof AnalyzeStoryOutputSchema>;

export async function analyzeStory(input: AnalyzeStoryInput): Promise<AnalyzeStoryOutput> {
  return analyzeStoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeStoryPrompt',
  input: {schema: AnalyzeStoryInputSchema},
  output: {schema: AnalyzeStoryOutputSchema},
  prompt: `You are a creative writing instructor. Your task is to analyze a story written by a user based on a starting sentence.

Starting Sentence: {{{starter}}}
User's Story: {{{userStory}}}

Analyze the user's story for creativity, coherence with the starting prompt, grammar, and overall writing style. Provide detailed, constructive feedback and a score from 0 to 100.`,
});

const analyzeStoryFlow = ai.defineFlow(
  {
    name: 'analyzeStoryFlow',
    inputSchema: AnalyzeStoryInputSchema,
    outputSchema: AnalyzeStoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
