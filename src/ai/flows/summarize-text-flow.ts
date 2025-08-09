'use server';
/**
 * @fileOverview A Genkit flow for summarizing a given text.
 * 
 * - summarizeText - A function that handles the text summarization process.
 * - SummarizeTextInput - The input type for the summarizeText function.
 * - SummarizeTextOutput - The return type for the summarizeText function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SummarizeTextInputSchema = z.object({
  text: z.string().describe('The text to summarize.'),
});
export type SummarizeTextInput = z.infer<typeof SummarizeTextInputSchema>;

const SummarizeTextOutputSchema = z.object({
  summary: z.string().describe('The generated summary of the text.'),
});

export type SummarizeTextOutput = z.infer<typeof SummarizeTextOutputSchema>;

const summaryPrompt = ai.definePrompt({
  name: 'summaryPrompt',
  input: { schema: SummarizeTextInputSchema },
  output: { schema: SummarizeTextOutputSchema },
  prompt: `
    You are an expert in creating concise and informative summaries.
    Your task is to summarize the provided text.
    Focus on the main ideas, key concepts, and important conclusions.
    The summary should be clear, easy to understand, and capture the essence of the text.

    Text to summarize:
    ---
    {{{text}}}
    ---
  `,
});

const summarizeTextFlow = ai.defineFlow(
  {
    name: 'summarizeTextFlow',
    inputSchema: SummarizeTextInputSchema,
    outputSchema: SummarizeTextOutputSchema,
  },
  async (input) => {
    const { output } = await summaryPrompt(input);
    return output!;
  }
);

export async function summarizeText(input: SummarizeTextInput): Promise<SummarizeTextOutput> {
  return summarizeTextFlow(input);
}
