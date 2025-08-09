
'use server';
/**
 * @fileOverview A Genkit flow for extracting the table of contents from a given text.
 * 
 * - extractTableOfContents - A function that handles the ToC extraction process.
 * - ExtractTocInput - The input type for the extractTableOfContents function.
 * - ExtractTocOutput - The return type for the extractTableOfContents function.
 */

import { ai } from '@/ai/genkit';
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
    You are an expert at parsing document structures from raw text.
    Your task is to find and extract the table of contents from the beginning of this textbook text.
    The table of contents might start with a heading like "Contents", "Table of Contents", or similar. It may also start immediately with chapter listings.
    The text is extracted from a PDF and may contain formatting artifacts like extra spaces or inconsistent line breaks. You must be robust to this.
    
    Guidelines:
    1. Scan the text to locate the beginning of the table of contents. Ignore any introductory text or forewords.
    2. Extract each entry, including its full title and number (e.g., "1.1 Introduction", "Chapter 2", "A.1 Some notation").
    3. Determine the nesting level (indentation) of each entry.
        - Main chapters (e.g., "Chapter 1", "1 Introduction", "Appendix A") are level 0.
        - Sub-sections (e.g., "1.1 History", "1.2 Overview") are level 1.
        - Sub-sub-sections (e.g., "1.1.1 The first law", "2.3.4 Qubits") are level 2.
    4. Ignore page numbers, which are often just numbers at the end of a line. The title is the text part.
    5. Stop processing when you detect the main body of the book starts (e.g., a heading like "Introduction" or "Chapter 1" that is clearly not part of the ToC list itself).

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
