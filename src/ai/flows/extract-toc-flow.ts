
'use server';

/**
 * @fileOverview A Genkit flow for extracting the table of contents from text.
 *
 * - extractTableOfContents - A function that extracts the ToC from a given text.
 * - TableOfContentsEntry - The type for a single entry in the ToC.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// Zod Schema for a single ToC entry
const TableOfContentsEntrySchema = z.object({
  title: z.string().describe('The title of the chapter or section.'),
  level: z.number().describe('The indentation level of the entry (e.g., 1 for chapter, 2 for subsection).'),
});

// Zod Schema for the entire ToC
const TableOfContentsSchema = z.object({
  entries: z.array(TableOfContentsEntrySchema),
});

// Exported types
export type TableOfContentsEntry = z.infer<typeof TableOfContentsEntrySchema>;

const tocExtractionPrompt = ai.definePrompt({
  name: 'tocExtractionPrompt',
  input: { schema: z.string() },
  output: { schema: TableOfContentsSchema },
  prompt: `
    You are an expert at parsing document structures. Your task is to extract the table of contents from the provided text.

    Analyze the text to identify chapter titles, section headings, and sub-sections. Look for patterns like "Chapter 1: ...", "Section 2.A.", or lists of topics followed by page numbers.

    For each entry you find, determine its title and its nesting level.
    - Top-level entries (e.g., "Chapter 1: Introduction") should be level 1.
    - Sub-sections within a chapter (e.g., "1.1 What is Science?") should be level 2.
    - Deeper sub-sections should have incrementally higher levels (3, 4, etc.).

    Please adhere to the following rules:
    - Do NOT include page numbers in the titles.
    - Exclude entries that are clearly not part of the main content, such as "Contents", "Index", "Appendix", "List of Figures", or "Bibliography".
    - If the document does not appear to have a structured table of contents, return an empty list of entries.

    Here is the text to analyze:
    ---
    {{{input}}}
    ---
  `,
});

const tocExtractionFlow = ai.defineFlow(
  {
    name: 'tocExtractionFlow',
    inputSchema: z.string(),
    outputSchema: TableOfContentsSchema,
  },
  async (text) => {
    // ToC is usually at the beginning of the book, so limit the input text for efficiency.
    const llmResponse = await tocExtractionPrompt(text.substring(0, 40000));
    return llmResponse.output || { entries: [] };
  }
);

// The main exported function that UIs will call
export async function extractTableOfContents(text: string): Promise<TableOfContentsEntry[]> {
  const result = await tocExtractionFlow(text);
  return result.entries;
}
