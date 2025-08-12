
'use server';

/**
 * @fileOverview A Genkit flow for generating a quiz from text.
 *
 * - generateQuiz - A function that creates a multiple-choice quiz from a given text.
 * - QuizType - The type for a quiz.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

import type { QuizType } from '@/types';

// Zod Schema for a single quiz question
const QuizQuestionSchema = z.object({
  question: z.string().describe('The multiple-choice question.'),
  options: z.array(z.string()).describe('An array of 4 possible answers.'),
  answer: z.string().describe('The correct answer from the options.'),
});

// Zod Schema for the entire quiz
const QuizSchema = z.object({
  title: z.string().describe('A title for the quiz, related to the text content.'),
  questions: z.array(QuizQuestionSchema).describe('An array of 3-5 quiz questions.'),
});


const quizPrompt = ai.definePrompt({
    name: 'quizPrompt',
    input: { schema: z.string() },
    output: { schema: QuizSchema },
    prompt: `
      You are an expert in creating educational quizzes.
      Based on the following text, generate a multiple-choice quiz with 3-5 questions to help a student test their understanding.
      For each question, provide 4 options, and clearly indicate the correct answer.
      The questions should cover the key concepts from the text.

      Text to process:
      ---
      {{{input}}}
      ---
    `,
});

const quizFlow = ai.defineFlow(
  {
    name: 'quizFlow',
    inputSchema: z.string(),
    outputSchema: QuizSchema,
  },
  async (text) => {
    const llmResponse = await quizPrompt(text);
    return llmResponse.output || { title: 'Quiz', questions: [] };
  }
);

// The main exported function that UIs will call
export async function generateQuiz(text: string): Promise<QuizType> {
  const result = await quizFlow(text);
  return result;
}

    