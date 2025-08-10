
'use server';

/**
 * @fileOverview A Genkit flow for generating a study session with audio and flashcards.
 *
 * - generateStudySession - A function that handles the study session generation process.
 * - StudySessionInput - The input type for the generateStudySession function.
 * - StudySessionOutput - The return type for the generateStudySession function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import wav from 'wav';
import { googleAI } from '@genkit-ai/googleai';

// Input Schema
const StudySessionInputSchema = z.object({
  text: z.string().describe('The textbook content for the study session.'),
});
export type StudySessionInput = z.infer<typeof StudySessionInputSchema>;

// Output Schema
const FlashcardSchema = z.object({
  question: z.string().describe('The question for the flashcard.'),
  answer: z.string().describe('The answer to the question.'),
});

const StudySessionOutputSchema = z.object({
  audioDataUri: z.string().describe('The base64 encoded data URI of the generated audio.'),
  flashcards: z.array(FlashcardSchema).describe('An array of generated flashcards.'),
});
export type StudySessionOutput = z.infer<typeof StudySessionOutputSchema>;

// Main exported function
export async function generateStudySession(input: StudySessionInput): Promise<StudySessionOutput> {
  return studySessionFlow(input);
}

// 1. Flashcard Generation Prompt
const flashcardPrompt = ai.definePrompt({
  name: 'flashcardPrompt',
  input: { schema: z.object({ text: z.string() }) },
  output: { schema: z.object({ flashcards: z.array(FlashcardSchema) }) },
  prompt: `
    You are an expert in creating educational content. Your task is to generate a series of flashcards from the provided text.
    For each flashcard, create a clear, concise question and a corresponding answer.
    Focus on key concepts, definitions, and important facts within the text.
    Generate between 5 and 10 high-quality flashcards from the given text.

    Text to process:
    ---
    {{{text}}}
    ---
  `,
});

// 2. Text-to-Speech Generation (No separate prompt, but a defined procedure)
async function textToSpeech(text: string): Promise<string> {
    const CHUNK_SIZE = 4500; // Gemini has a 5000 character limit, leaving a buffer
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += CHUNK_SIZE) {
        chunks.push(text.substring(i, i + CHUNK_SIZE));
    }

    const audioBuffers: Buffer[] = [];

    for (const chunk of chunks) {
        const { media } = await ai.generate({
            model: googleAI.model('gemini-2.5-flash-preview-tts'),
            config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Algenib' },
                    },
                },
            },
            prompt: chunk,
        });
        
        if (!media) {
            throw new Error('TTS service failed to return audio for a chunk.');
        }

        const audioBuffer = Buffer.from(
            media.url.substring(media.url.indexOf(',') + 1),
            'base64'
        );
        audioBuffers.push(audioBuffer);
    }
    
    const combinedPcm = Buffer.concat(audioBuffers);
    const wavData = await toWav(combinedPcm);

    return 'data:audio/wav;base64,' + wavData;
}


// Helper to convert PCM to WAV
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', function (d: Buffer) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}


// 3. The main flow that combines both tasks
const studySessionFlow = ai.defineFlow(
  {
    name: 'studySessionFlow',
    inputSchema: StudySessionInputSchema,
    outputSchema: StudySessionOutputSchema,
  },
  async (input) => {
    // Run both tasks in parallel to save time
    const [flashcardResult, audioResult] = await Promise.all([
      flashcardPrompt({text: input.text}),
      textToSpeech(input.text)
    ]);
    
    const flashcards = flashcardResult.output?.flashcards ?? [];

    return {
      audioDataUri: audioResult,
      flashcards: flashcards,
    };
  }
);
