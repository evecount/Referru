
'use server';

/**
 * @fileOverview A Genkit flow for extracting the table of contents from an image of a PDF page.
 *
 * - extractTableOfContentsFromImage - A function that extracts the ToC from a given image data URI.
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

const tocImageExtractionPrompt = ai.definePrompt({
  name: 'tocImageExtractionPrompt',
  input: {
    schema: z.object({
      imageDataUri: z
        .string()
        .describe(
          "A photo of a document page, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
        ),
    })
  },
  output: { schema: TableOfContentsSchema },
  prompt: `
    You are an expert OCR (Optical Character Recognition) engine specializing in document structures.
    Your task is to visually analyze the provided image of a document page and extract its primary navigational structure. This could be labeled "Contents", "Table of Contents", "Chapters", "Sections", or something similar.
    The table of contents might be spread across multiple pages, so just extract what you see on this single page.

    Look for visual cues like chapter titles, section headings, sub-sections, and page numbers aligned in a list format.
    Your output should be an exact reflection of the document's structure as seen in the image.

    For each entry you find, determine its title and its nesting level.
    - Top-level entries (e.g., "Chapter 1: Introduction") should be level 1.
    - Sub-sections within a chapter (e.g., "1.1 What is Science?") should be level 2.
    - Deeper sub-sections should have incrementally higher levels (3, 4, etc.).

    Please adhere to the following rules:
    - Do NOT include page numbers in the titles. Just extract the title text.
    - Exclude entries that are clearly not part of the main content structure, such as "Index", "Appendix", "List of Figures", or "Bibliography".
    - If the page does not appear to contain a table of contents, return an empty list of entries.

    Here is the image to analyze:
    ---
    {{media url=imageDataUri}}
    ---
  `,
});

const tocImageExtractionFlow = ai.defineFlow(
  {
    name: 'tocImageExtractionFlow',
    inputSchema: z.string(),
    outputSchema: TableOfContentsSchema,
  },
  async (imageDataUri) => {
    const llmResponse = await tocImageExtractionPrompt({ imageDataUri });
    return llmResponse.output || { entries: [] };
  }
);

// The main exported function that UIs will call
export async function extractTableOfContentsFromImage(imageDataUri: string): Promise<z.infer<typeof TableOfContentsEntrySchema>[]> {
  const result = await tocImageExtractionFlow(imageDataUri);
  return result.entries;
}
