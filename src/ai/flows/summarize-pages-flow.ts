
'use server';

/**
 * @fileOverview A Genkit flow for summarizing a chunk of text.
 *
 * - summarizePageChunk - A function that creates a short title for a block of text.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const PageChunkSchema = z.object({
    text: z.string().describe("The text content to summarize."),
    startPage: z.number().describe("The starting page number of the chunk."),
    endPage: z.number().describe("The ending page number of the chunk."),
});

const SummarySchema = z.object({
  title: z.string().describe('A short, descriptive title for the content of the text, suitable for a table of contents. Should be 5-10 words.'),
});

const summaryPrompt = ai.definePrompt({
    name: 'summaryPrompt',
    input: { schema: PageChunkSchema },
    output: { schema: SummarySchema },
    prompt: `
      You are an expert at quickly summarizing document sections.
      Analyze the following text, which comes from pages {{startPage}} to {{endPage}} of a document.
      Based on the key topics, concepts, and headings in this text, create a single, concise, and descriptive title for this section.
      The title should be about 5-10 words long and serve as a useful label in a table of contents.
      Do not wrap the title in quotes.

      Text to analyze:
      ---
      {{{text}}}
      ---
    `,
});

const summaryFlow = ai.defineFlow(
  {
    name: 'summaryFlow',
    inputSchema: PageChunkSchema,
    outputSchema: SummarySchema,
  },
  async (chunk) => {
    const llmResponse = await summaryPrompt(chunk);
    return llmResponse.output || { title: `Pages ${chunk.startPage}-${chunk.endPage}` };
  }
);

// The main exported function that UIs will call
export async function summarizePageChunk(text: string, startPage: number, endPage: number): Promise<string> {
  const result = await summaryFlow({ text, startPage, endPage });
  return result.title;
}
