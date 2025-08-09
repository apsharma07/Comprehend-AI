'use server';
/**
 * @fileOverview An AI agent for analyzing user speech.
 *
 * - analyzeSpeech - A function that handles the speech analysis process.
 * - AnalyzeSpeechInput - The input type for the analyzeSpeech function.
 * - AnalyzeSpeechOutput - The return type for the analyzeSpeech function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSpeechInputSchema = z.object({
  topic: z.string().describe('The topic the user was asked to speak about.'),
  transcription: z.string().describe('The transcription of the user\'s speech.'),
});
export type AnalyzeSpeechInput = z.infer<typeof AnalyzeSpeechInputSchema>;

const AnalyzeSpeechOutputSchema = z.object({
  feedback: z.string().describe('Constructive feedback on the user\'s speech, including clarity, relevance, and grammar.'),
  score: z.number().describe('A score from 0 to 100 on the quality of the speech.'),
});
export type AnalyzeSpeechOutput = z.infer<typeof AnalyzeSpeechOutputSchema>;

export async function analyzeSpeech(input: AnalyzeSpeechInput): Promise<AnalyzeSpeechOutput> {
  return analyzeSpeechFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSpeechPrompt',
  input: {schema: AnalyzeSpeechInputSchema},
  output: {schema: AnalyzeSpeechOutputSchema},
  prompt: `You are an expert speech analyst. Your task is to analyze the user's speech based on the provided topic and transcription. Provide constructive feedback and a score.

Topic: {{{topic}}}
Transcription: {{{transcription}}}

Analyze the transcription for clarity, relevance to the topic, grammar, and fluency. Provide detailed feedback and a score from 0 to 100.`,
});

const analyzeSpeechFlow = ai.defineFlow(
  {
    name: 'analyzeSpeechFlow',
    inputSchema: AnalyzeSpeechInputSchema,
    outputSchema: AnalyzeSpeechOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
