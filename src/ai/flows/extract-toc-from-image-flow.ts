
'use server';
/**
 * @fileOverview A Genkit flow for extracting the table of contents from textbook page images.
 *
 * - extractTableOfContentsFromImages - A function that takes images of pages
 *   and returns a structured table of contents.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { extractTableOfContents } from './extract-toc-flow';
import type { TableOfContents } from './extract-toc-flow';

const imageInputSchema = z.object({
    pages: z.array(z.object({
        pageNumber: z.number(),
        dataUri: z.string().describe("A base64 encoded image of a single textbook page as a data URI.")
    }))
});

const imageToTextPrompt = ai.definePrompt({
    name: 'imageToTextPrompt',
    input: { schema: imageInputSchema },
    // IMPORTANT: Allow the model to return null if no text is found.
    output: { schema: z.string().nullable() },
    prompt: `
        You are an expert at Optical Character Recognition (OCR).
        The following are images from the first few pages of a textbook.
        Extract all the text from these pages in the order they are provided.
        Preserve the general layout and structure of the text as best you can.
        Combine the text from all pages into a single block.
        If you cannot find any text, return null.

        Images:
        {{#each pages}}
        Page {{pageNumber}}:
        {{media url=dataUri}}
        ---
        {{/each}}
  `,
});


const extractTocFromImagesFlow = ai.defineFlow(
  {
    name: 'extractTocFromImagesFlow',
    inputSchema: imageInputSchema,
    outputSchema: z.any(), // We will return the output of the other flow
  },
  async (input) => {
    // 1. Convert images to a single block of text using an LLM.
    const llmResponse = await imageToTextPrompt(input);
    const text = llmResponse.output;

    // IMPORTANT: If the model returns no text, we can't proceed.
    // This check handles the `null` case gracefully, preventing the crash.
    if (!text) {
        return { entries: [] };
    }

    // 2. Feed the extracted text into the existing text-based ToC extractor.
    return await extractTableOfContents(text);
  }
);


export async function extractTableOfContentsFromImages(input: z.infer<typeof imageInputSchema>): Promise<TableOfContents> {
    const result = await extractTocFromImagesFlow(input);
     if (result && result.entries) {
        result.entries.sort((a, b) => a.page - b.page);
    }
    return result || { entries: [] };
}
