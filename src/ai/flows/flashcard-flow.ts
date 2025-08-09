
'use server';
/**
 * @fileOverview A Genkit flow for generating flashcards from a given text.
 * 
 * - generateFlashcards - A function that handles the flashcard generation process.
 * - GenerateFlashcardsInput - The input type for the generateFlashcards function.
 * - GenerateFlashcardsOutput - The return type for the generateFlashcards function.
 */

import { ai } from '@/ai/genkit';
import { FlashcardType } from '@/types';
import { z } from 'zod';

const GenerateFlashcardsInputSchema = z.object({
  text: z.string().describe('The text to generate flashcards from.'),
});
export type GenerateFlashcardsInput = z.infer<typeof GenerateFlashcardsInputSchema>;

const GenerateFlashcardsOutputSchema = z.object({
  flashcards: z.array(z.object({
    question: z.string().describe('The question for the flashcard, derived from the text.'),
    answer: z.string().describe('The answer to the question, derived from the text.'),
  })).describe('An array of generated flashcards.'),
});

export type GenerateFlashcardsOutput = z.infer<typeof GenerateFlashcardsOutputSchema>;

const flashcardPrompt = ai.definePrompt({
  name: 'flashcardPrompt',
  input: { schema: GenerateFlashcardsInputSchema },
  output: { schema: GenerateFlashcardsOutputSchema },
  prompt: `
    You are an expert in creating educational content. Your task is to generate a series of flashcards from the provided text.
    For each flashcard, create a clear, concise question and a corresponding answer.
    Focus on key concepts, definitions, and important facts within the text.
    Generate as many high-quality flashcards as you can from the given text.

    Text to process:
    ---
    {{{text}}}
    ---
  `,
});

const generateFlashcardsFlow = ai.defineFlow(
  {
    name: 'generateFlashcardsFlow',
    inputSchema: GenerateFlashcardsInputSchema,
    outputSchema: GenerateFlashcardsOutputSchema,
  },
  async (input) => {
    const { output } = await flashcardPrompt(input);
    return output!;
  }
);

export async function generateFlashcards(input: GenerateFlashcardsInput): Promise<GenerateFlashcardsOutput> {
  return generateFlashcardsFlow(input);
}
