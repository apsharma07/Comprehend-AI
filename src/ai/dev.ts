import { config } from 'dotenv';
config();

import '@/ai/flows/complete-story.ts';
import '@/ai/flows/generate-reading-passage.ts';
import '@/ai/flows/generate-verbal-mcq.ts';
import '@/ai/flows/generate-speaking-topic.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/analyze-speech.ts';
import '@/ai/flows/speech-to-text.ts';
