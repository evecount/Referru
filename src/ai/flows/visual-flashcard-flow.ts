
'use server';

/**
 * @fileOverview A Genkit flow for generating flashcards from text and an accompanying image.
 *
 * - generateFlashcardsFromPage - A function that creates flashcards from the text and image of a page.
 * - FlashcardType - The type for a single flashcard.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

import type { FlashcardType } from '@/types';

// Zod Schema for the input, which now includes an image
const VisualFlashcardInputSchema = z.object({
  text: z.string().describe('The text extracted from the page.'),
  imageDataUri: z.string().describe("A PNG image of the page, as a data URI."),
});

// Zod Schema for a single flashcard (re-used)
const FlashcardSchema = z.object({
  question: z.string().describe('The question for the flashcard.'),
  answer: z.string().describe('The answer to the question.'),
});

// Zod Schema for the array of flashcards (re-used)
const FlashcardsSchema = z.object({
  flashcards: z.array(FlashcardSchema),
});

const visualFlashcardPrompt = ai.definePrompt({
    name: 'visualFlashcardPrompt',
    input: { schema: VisualFlashcardInputSchema },
    output: { schema: FlashcardsSchema },
    prompt: `
      You are an expert in creating educational content from complex, technical, and academic material.
      Based on the following text and image from a textbook page, generate a set of 5-10 flashcards.
      
      **Crucially, use the provided image to understand the context, especially for mathematical formulas, diagrams, and figures.**
      The text extraction may be imperfect, so the image is the primary source of truth for complex notation.

      Each flashcard should have a clear, concise question and a corresponding answer.
      Focus on the most important concepts, definitions, and formulas on the page.
      If the material is not suitable for flashcards, return an empty list.

      Image of the page:
      {{media url=imageDataUri}}

      Extracted text (use for context, but trust the image for details):
      ---
      {{{text}}}
      ---
    `,
});

const visualFlashcardFlow = ai.defineFlow(
  {
    name: 'visualFlashcardFlow',
    inputSchema: VisualFlashcardInputSchema,
    outputSchema: FlashcardsSchema,
  },
  async (input) => {
    const llmResponse = await visualFlashcardPrompt(input);
    return llmResponse.output || { flashcards: [] };
  }
);

export async function generateFlashcardsFromPage(input: z.infer<typeof VisualFlashcardInputSchema>): Promise<FlashcardType[]> {
  const result = await visualFlashcardFlow(input);
  return result?.flashcards || [];
}
