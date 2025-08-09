'use server';
/**
 * @fileOverview An AI agent for generating verbal reasoning multiple choice questions.
 *
 * - generateVerbalMcq - A function that generates a set of MCQs.
 * - McqItemSchema - The Zod schema for a single MCQ item.
 * - GenerateVerbalMcqOutput - The return type for the generateVerbalMcq function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const McqItemSchema = z.object({
  question: z.string().describe("The multiple choice question."),
  options: z.array(z.string()).length(4).describe("An array of 4 possible answers."),
  answer: z.string().describe("The correct answer, which must be one of the options."),
});
export type McqItem = z.infer<typeof McqItemSchema>;

const GenerateVerbalMcqOutputSchema = z.object({
  mcqs: z.array(McqItemSchema).length(5).describe('An array of 5 verbal reasoning MCQs.'),
});
export type GenerateVerbalMcqOutput = z.infer<typeof GenerateVerbalMcqOutputSchema>;

export async function generateVerbalMcq(): Promise<GenerateVerbalMcqOutput> {
  return generateVerbalMcqFlow({});
}

const prompt = ai.definePrompt({
  name: 'generateVerbalMcqPrompt',
  output: {schema: GenerateVerbalMcqOutputSchema},
  prompt: `You are an expert in verbal reasoning and language tests. 
  
  Generate 5 multiple-choice questions (MCQs) to test a user's verbal reasoning skills. The questions should cover topics like synonyms, antonyms, analogies, and idioms. 
  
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
