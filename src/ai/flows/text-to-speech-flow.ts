'use server';
/**
 * @fileOverview A Genkit flow for converting text to speech.
 *
 * - textToSpeech - A function that takes text and returns a data URI for the audio.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'zod';
import wav from 'wav';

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

    const bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', (d: Buffer) => bufs.push(d));
    writer.on('end', () => resolve(Buffer.concat(bufs).toString('base64')));

    writer.write(pcmData);
    writer.end();
  });
}

export async function textToSpeech(text: string): Promise<string> {
  const ttsFlow = ai.defineFlow(
    {
      name: 'ttsFlow',
      inputSchema: z.string(),
      outputSchema: z.string(),
    },
    async (text) => {
      // Chunk the text to avoid hitting character limits
      const CHUNK_SIZE = 4500; // Leave a buffer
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
  );

  return ttsFlow(text);
}
