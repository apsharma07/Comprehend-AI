'use server';
/**
 * @fileOverview A flow for converting speech to text.
 *
 * - speechToText - Converts audio data into a transcription.
 * - SpeechToTextInput - The input type for the speechToText function.
 * - SpeechToTextOutput - The return type for the speechToText function.
 */
import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const SpeechToTextInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "The user's speech as an audio data URI. Expected format: 'data:audio/wav;base64,<encoded_data>'."
    ),
});
export type SpeechToTextInput = z.infer<typeof SpeechToTextInputSchema>;

const SpeechToTextOutputSchema = z.object({
  transcription: z.string().describe('The transcription of the user\'s speech.'),
});
export type SpeechToTextOutput = z.infer<typeof SpeechToTextOutputSchema>;

export async function speechToText(input: SpeechToTextInput): Promise<SpeechToTextOutput> {
  return speechToTextFlow(input);
}

const speechToTextFlow = ai.defineFlow(
  {
    name: 'speechToTextFlow',
    inputSchema: SpeechToTextInputSchema,
    outputSchema: SpeechToTextOutputSchema,
  },
  async ({audioDataUri}) => {
    const {text} = await ai.generate({
        model: googleAI.model('gemini-2.0-flash'),
        prompt: [{media: {url: audioDataUri, contentType: 'audio/wav'}}],
    });
    return {
      transcription: text,
    };
  }
);
