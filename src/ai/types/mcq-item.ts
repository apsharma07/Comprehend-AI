/**
 * @fileOverview Defines the shared Zod schema and TypeScript type for a single MCQ item.
 */
import {z} from 'zod';

export const McqItemSchema = z.object({
  question: z.string().describe("The multiple choice question."),
  options: z.array(z.string()).length(4).describe("An array of 4 possible answers."),
  answer: z.string().describe("The correct answer, which must be one of the options."),
});

export type McqItem = z.infer<typeof McqItemSchema>;
