'use server';
/**
 * @fileOverview An AI agent for generating verbal reasoning multiple choice questions.
 *
 * - generateVerbalMcq - A function that generates a set of MCQs.
 * - GenerateVerbalMcqOutput - The return type for the generateVerbalMcq function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { McqItemSchema } from '@/ai/types/mcq-item';

const GenerateVerbalMcqInputSchema = z.object({
  seed: z.string().describe('A random string to ensure uniqueness.'),
});
export type GenerateVerbalMcqInput = z.infer<typeof GenerateVerbalMcqInputSchema>;

const GenerateVerbalMcqOutputSchema = z.object({
  mcqs: z.array(McqItemSchema).length(20).describe('An array of 20 verbal reasoning MCQs.'),
});
export type GenerateVerbalMcqOutput = z.infer<typeof GenerateVerbalMcqOutputSchema>;

export async function generateVerbalMcq(input: GenerateVerbalMcqInput): Promise<GenerateVerbalMcqOutput> {
  return generateVerbalMcqFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateVerbalMcqPrompt',
  input: { schema: GenerateVerbalMcqInputSchema },
  output: {schema: GenerateVerbalMcqOutputSchema},
  prompt: `You are an expert in English grammar and language tests. 
  
  Generate 20 multiple-choice questions (MCQs) to test a user's grammar skills. The questions should be of hard difficulty and cover topics like identifying articles, verbs, and adjectives in sentences.
  
  For each question, provide 4 options and clearly indicate the correct answer. The provided seed is for uniqueness and should not be part of the questions: {{{seed}}}.`,
});

const generateVerbalMcqFlow = ai.defineFlow(
  {
    name: 'generateVerbalMcqFlow',
    inputSchema: GenerateVerbalMcqInputSchema,
    outputSchema: GenerateVerbalMcqOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
