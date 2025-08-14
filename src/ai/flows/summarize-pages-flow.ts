
'use server';

/**
 * @fileOverview A Genkit flow for summarizing the content of a textbook page.
 *
 * - summarizePage - A function that takes page text and returns a concise summary.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const summaryPrompt = ai.definePrompt({
    name: 'summaryPrompt',
    input: { schema: z.string() },
    output: { schema: z.string() },
    prompt: `
      You are an expert academic research assistant.
      Read the following text from a textbook page and provide a concise summary (2-3 sentences)
      of the main topics and key concepts being discussed. This summary will be used to find
      relevant academic papers.

      Text to process:
      ---
      {{{input}}}
      ---
    `,
});

const summaryFlow = ai.defineFlow(
  {
    name: 'summaryFlow',
    inputSchema: z.string(),
    outputSchema: z.string(),
  },
  async (text) => {
    if (!text) return 'No content to summarize.';
    const llmResponse = await summaryPrompt(text);
    return llmResponse.output || 'Could not generate a summary for the provided text.';
  }
);


export async function summarizePage(text: string): Promise<string> {
  const result = await summaryFlow(text);
  return result;
}
