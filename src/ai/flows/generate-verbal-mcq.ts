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

const GenerateVerbalMcqOutputSchema = z.object({
  mcqs: z.array(McqItemSchema).length(20).describe('An array of 20 verbal reasoning MCQs.'),
});
export type GenerateVerbalMcqOutput = z.infer<typeof GenerateVerbalMcqOutputSchema>;

export async function generateVerbalMcq(): Promise<GenerateVerbalMcqOutput> {
  return generateVerbalMcqFlow({});
}

const prompt = ai.definePrompt({
  name: 'generateVerbalMcqPrompt',
  output: {schema: GenerateVerbalMcqOutputSchema},
  prompt: `You are an expert in English grammar and language tests. 
  
  Generate 20 multiple-choice questions (MCQs) to test a user's grammar skills. The questions should be of medium difficulty and cover topics like identifying articles, verbs, and adjectives in sentences.
  
  For each question, provide 4 options and clearly indicate the correct answer.`,
});

const generateVerbalMcqFlow = ai.defineFlow(
  {
    name: 'generateVerbalMcqFlow',
    outputSchema: GenerateVerbalMcqOutputSchema,
  },
  async () => {
    const {output} = await prompt({});
    return output!;
  }
);
