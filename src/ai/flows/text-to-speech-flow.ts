
'use server';

/**
 * @fileOverview A Genkit flow for converting text to speech.
 * 
 * - textToSpeech - A function that handles the text-to-speech conversion process.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import wav from 'wav';
import { googleAI } from '@genkit-ai/googleai';

const TextToSpeechOutputSchema = z.object({
  media: z.string().describe("The synthesized audio as a base64-encoded data URI."),
});

type TextToSpeechOutput = z.infer<typeof TextToSpeechOutputSchema>;

export async function textToSpeech(text: string): Promise<TextToSpeechOutput> {
  // Gemini has a 5000 character limit per request for TTS.
  // We need to chunk the text to handle larger inputs.
  const CHUNK_SIZE = 4500; // Leave some buffer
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

  return {
    media: 'data:audio/wav;base64,' + wavData,
  };
}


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
