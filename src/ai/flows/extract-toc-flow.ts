
'use server';
/**
 * @fileOverview A Genkit flow for extracting the table of contents from a given text.
 * 
 * - extractTableOfContents - A function that handles the ToC extraction process.
 * - ExtractTocInput - The input type for the extractTableOfContents function.
 * - ExtractTocOutput - The return type for the extractTableOfContents function.
 */

import { ai } from '@/ai/genkit';
import { TableOfContentsEntry } from '@/types';
import { z } from 'zod';

const ExtractTocInputSchema = z.object({
  text: z.string().describe('The first ~20,000 characters of a textbook to search for a table of contents.'),
});
export type ExtractTocInput = z.infer<typeof ExtractTocInputSchema>;

const ExtractTocOutputSchema = z.object({
  tableOfContents: z.array(z.object({
    title: z.string().describe('The full title of the chapter or section, including numbers like "1.1".'),
    level: z.number().describe('The indentation level of the entry, where 0 is a main chapter, 1 is a sub-section, etc.'),
  })).describe('An array of table of contents entries.'),
});

export type ExtractTocOutput = z.infer<typeof ExtractTocOutputSchema>;

const tocPrompt = ai.definePrompt({
  name: 'tocPrompt',
  input: { schema: ExtractTocInputSchema },
  output: { schema: ExtractTocOutputSchema },
  prompt: `
    You are an expert at parsing document structures.
    Your task is to find and extract the table of contents from the beginning of this textbook.
    The table of contents might start with a heading like "Contents".
    Extract each entry, including its number (e.g., "1.1", "Chapter 2").
    Determine the nesting level of each entry. For example, "Chapter 1" would be level 0, "1.1 Introduction" would be level 1, "1.1.1" would be level 2.

    Text to process:
    ---
    {{{text}}}
    ---
  `,
});

const extractTocFlow = ai.defineFlow(
  {
    name: 'extractTocFlow',
    inputSchema: ExtractTocInputSchema,
    outputSchema: ExtractTocOutputSchema,
  },
  async (input) => {
    const { output } = await tocPrompt(input);
    return output!;
  }
);

export async function extractTableOfContents(input: ExtractTocInput): Promise<ExtractTocOutput> {
  return extractTocFlow(input);
}
