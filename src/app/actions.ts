'use server';

import { generateFlashcards, type GenerateFlashcardsOutput } from '@/ai/flows/generate-flashcards';

export async function createFlashcardsAction(
  textSection: string
): Promise<GenerateFlashcardsOutput | { error: string }> {
  if (!textSection || textSection.trim().length < 50) {
    return { error: 'Please select a larger section of text to generate flashcards.' };
  }

  try {
    const flashcards = await generateFlashcards({ textSection });
    if (!flashcards || flashcards.length === 0) {
        return { error: 'The AI could not generate flashcards from the selected text. Please try a different section.' };
    }
    return flashcards;
  } catch (error) {
    console.error('Error generating flashcards:', error);
    return { error: 'An unexpected error occurred while generating flashcards. Please try again later.' };
  }
}
