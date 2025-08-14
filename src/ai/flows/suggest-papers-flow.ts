
'use server';

/**
 * @fileOverview A Genkit flow for suggesting relevant academic papers.
 *
 * - suggestPapers - A function that takes a summary and returns a list of paper suggestions.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { PaperSuggestion } from '@/types';

// Zod schema for a single paper suggestion
const PaperSchema = z.object({
  title: z.string().describe('The full title of the academic paper.'),
  authors: z.array(z.string()).describe('A list of the main authors.'),
  year: z.number().describe('The year the paper was published.'),
  summary: z.string().describe('A one or two-sentence summary of the paper\'s key findings.'),
  url: z.string().url().optional().describe('A direct URL to the paper (e.g., on arXiv, ACM Digital Library).'),
});

// Zod schema for the list of suggestions
const PaperSuggestionsSchema = z.object({
  papers: z.array(PaperSchema).describe('An array of 3-5 relevant academic paper suggestions.'),
});


const paperSuggestionPrompt = ai.definePrompt({
    name: 'paperSuggestionPrompt',
    input: { schema: z.string() },
    output: { schema: PaperSuggestionsSchema },
    prompt: `
      You are an expert research librarian with access to a vast database of academic and scientific papers.
      A student has provided you with a summary of a textbook page they are studying.
      Your task is to suggest 3-5 seminal or highly relevant papers that would be excellent further reading on the topics mentioned in the summary.

      For each paper, provide the title, authors, publication year, a brief summary, and a URL if a public version is available.
      Focus on foundational papers or well-regarded survey papers if the topic is broad.

      Page Summary:
      ---
      {{{input}}}
      ---
    `,
});

const suggestPapersFlow = ai.defineFlow(
  {
    name: 'suggestPapersFlow',
    inputSchema: z.string(),
    outputSchema: PaperSuggestionsSchema,
  },
  async (summary) => {
    if (!summary) return { papers: [] };
    const llmResponse = await paperSuggestionPrompt(summary);
    return llmResponse.output || { papers: [] };
  }
);


export async function suggestPapers(summary: string): Promise<PaperSuggestion[]> {
  const result = await suggestPapersFlow(summary);
  return result?.papers || [];
}
