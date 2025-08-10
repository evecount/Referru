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

// The main exported function that UIs will call
export async function extractTableOfContents(text: string): Promise<TableOfContentsEntry[]> {
  const tocExtractionFlow = ai.defineFlow(
    {
      name: 'tocExtractionFlow',
      inputSchema: z.string(),
      outputSchema: TableOfContentsSchema,
    },
    async (text) => {
      const prompt = `
        Extract the table of contents from the following textbook text.
        Identify all major chapters, sections, and subsections.
        For each entry, determine its title and its indentation level.
        Top-level entries (like chapters) should be level 1.
        Subsections should have increasing levels (2, 3, etc.).
        Do not include page numbers.
        Ignore appendices, indexes, and other non-content sections.

        Here is the text:
        ---
        ${text.substring(0, 25000)}
        ---
      `;

      const llmResponse = await ai.generate({
        prompt: prompt,
        output: {
          schema: TableOfContentsSchema,
        },
      });

      return llmResponse.output() || { entries: [] };
    }
  );

  const result = await tocExtractionFlow(text);
  return result.entries;
}
