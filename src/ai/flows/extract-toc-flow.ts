
'use server';
/**
 * @fileOverview A Genkit flow for extracting the table of contents from a textbook.
 *
 * - extractTableOfContents - A function that takes the text of the first few pages
 *   and returns a structured table of contents.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// Zod schema for a single entry in the table of contents
const TocEntrySchema = z.object({
  title: z.string().describe('The title of the chapter or section.'),
  page: z.number().describe('The starting page number for this entry.'),
});

// Zod schema for the full table of contents
const TocSchema = z.object({
  entries: z.array(TocEntrySchema),
});
export type TableOfContents = z.infer<typeof TocSchema>;


const tocPrompt = ai.definePrompt({
  name: 'tocPrompt',
  input: { schema: z.string() },
  output: { schema: TocSchema },
  prompt: `
    You are an expert at parsing academic and technical documents.
    The following text is extracted from the first several pages of a PDF textbook.
    Your task is to analyze this text and extract a structured Table of Contents from it.

    Identify each major chapter and section.
    Extract the exact title and its corresponding starting page number.
    Ignore any introductory material like "Contents", "Preface", or page numbers in roman numerals (i, ii, ix, etc.) unless they are part of a chapter title.
    Focus on the main content sections. Structure the output as a list of entries, each with a title and a page number.

    If you cannot find a valid table of contents in the text, return an empty list of entries.

    Text to process:
    ---
    {{{input}}}
    ---
  `,
});

const extractTocFlow = ai.defineFlow(
  {
    name: 'extractTocFlow',
    inputSchema: z.string(),
    outputSchema: TocSchema,
  },
  async (text) => {
    const llmResponse = await tocPrompt(text);
    return llmResponse.output || { entries: [] };
  }
);


export async function extractTableOfContents(text: string): Promise<TableOfContents> {
    const result = await extractTocFlow(text);
    // Simple sort to ensure entries are in the correct order by page number.
    if (result && result.entries) {
        result.entries.sort((a, b) => a.page - b.page);
    }
    return result;
}
