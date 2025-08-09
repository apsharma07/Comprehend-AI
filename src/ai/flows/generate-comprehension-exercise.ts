
'use server';
/**
 * @fileOverview An AI agent for generating reading comprehension exercises.
 *
 * - generateComprehensionExercise - A function that generates a passage and MCQs.
 * - GenerateComprehensionExerciseOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { McqItemSchema } from '@/ai/types/mcq-item';

export const GenerateComprehensionExerciseOutputSchema = z.object({
  passage: z.string().describe('A short reading comprehension passage of about 150-200 words, suitable for a high school student.'),
  mcqs: z.array(McqItemSchema).length(5).describe('An array of 5 multiple-choice questions based on the passage.'),
});
export type GenerateComprehensionExerciseOutput = z.infer<typeof GenerateComprehensionExerciseOutputSchema>;

export async function generateComprehensionExercise(): Promise<GenerateComprehensionExerciseOutput> {
  const generateComprehensionExerciseFlow = ai.defineFlow(
    {
      name: 'generateComprehensionExerciseFlow',
      outputSchema: GenerateComprehensionExerciseOutputSchema,
    },
    async () => {
      const prompt = ai.definePrompt({
        name: 'generateComprehensionExercisePrompt',
        output: {schema: GenerateComprehensionExerciseOutputSchema},
        prompt: `You are an expert in creating educational content. 
    
    Your task is to generate a complete reading comprehension exercise.
    
    First, create a short reading passage of about 150-200 words on a topic suitable for a high school student. The passage should be engaging and informative.
    
    Second, based on the passage you just created, generate 5 multiple-choice questions (MCQs) that test the reader's understanding of the passage. The questions should cover main ideas, details, and inferences. For each question, provide 4 options and clearly indicate the correct answer.`,
      });
  
      const {output} = await prompt({});
      return output!;
    }
  );

  return await generateComprehensionExerciseFlow();
}
