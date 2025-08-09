'use server';
/**
 * @fileOverview An AI agent for generating a reading comprehension exercise.
 *
 * - generateComprehensionExercise - A function that handles the exercise generation.
 * - GenerateComprehensionExerciseInput - The input type for the function.
 * - GenerateComprehensionExerciseOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { McqItemSchema } from '@/ai/types/mcq-item';

const GenerateComprehensionExerciseInputSchema = z.object({
  topic: z.string().describe('The topic for the reading passage.'),
});
export type GenerateComprehensionExerciseInput = z.infer<typeof GenerateComprehensionExerciseInputSchema>;

const GenerateComprehensionExerciseOutputSchema = z.object({
  passage: z.string().describe('A short reading passage on an interesting topic, around 100-150 words.'),
  mcqs: z.array(McqItemSchema).length(5).describe('An array of 5 multiple-choice questions based on the passage.'),
});
export type GenerateComprehensionExerciseOutput = z.infer<typeof GenerateComprehensionExerciseOutputSchema>;

const comprehensionPrompt = ai.definePrompt({
  name: 'generateComprehensionExercisePrompt',
  input: { schema: GenerateComprehensionExerciseInputSchema },
  output: { schema: GenerateComprehensionExerciseOutputSchema },
  prompt: `You are an expert in creating educational content. 
    
    Generate a short, interesting reading passage suitable for an adult learner on the topic of {{{topic}}}, approximately 100-150 words long.
    
    After the passage, create exactly 5 multiple-choice questions (MCQs) that test comprehension of the passage. The questions should cover key details, main ideas, and inferences.
    
    For each question, provide 4 options and clearly indicate the correct answer.`,
});

export async function generateComprehensionExercise(input: GenerateComprehensionExerciseInput): Promise<GenerateComprehensionExerciseOutput> {
  const { output } = await comprehensionPrompt(input);
  return output!;
}
