
'use server';

/**
 * @fileOverview A Genkit flow for generating flashcards from text.
 *
 * - generateFlashcards - A function that creates flashcards from a given text.
 * - FlashcardType - The type for a single flashcard.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

import type { FlashcardType } from '@/types';

// Zod Schema for a single flashcard
const FlashcardSchema = z.object({
  question: z.string().describe('The question for the flashcard.'),
  answer: z.string().describe('The answer to the question.'),
});

// Zod Schema for the array of flashcards
const FlashcardsSchema = z.object({
  flashcards: z.array(FlashcardSchema),
});

const flashcardPrompt = ai.definePrompt({
    name: 'flashcardPrompt',
    input: { schema: z.string() },
    output: { schema: FlashcardsSchema },
    prompt: `
      You are an expert in creating educational content.
      Based on the following text, generate a set of 5-10 flashcards to help a student learn this material.
      Each flashcard should have a clear, concise question and a corresponding answer.
      Focus on the most important concepts, definitions, and facts in the text.
      If the text is too short or doesn't contain enough information to create flashcards, return an empty list.

      Text to process:
      ---
      {{{input}}}
      ---
    `,
});

const flashcardFlow = ai.defineFlow(
  {
    name: 'flashcardFlow',
    inputSchema: z.string(),
    outputSchema: FlashcardsSchema,
  },
  async (text) => {
    const llmResponse = await flashcardPrompt(text);
    // Add a check to ensure output is not null and has the flashcards property.
    return llmResponse.output || { flashcards: [] };
  }
);

// The main exported function that UIs will call
export async function generateFlashcards(text: string): Promise<FlashcardType[]> {
  // Gracefully handle cases where the flow might return null or an unexpected structure.
  const result = await flashcardFlow(text);
  return result?.flashcards || [];
}
