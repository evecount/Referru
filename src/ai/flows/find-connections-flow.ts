
'use server';

/**
 * @fileOverview A Genkit flow for finding conceptual connections between a text and a library of books.
 *
 * - findConnections - A function that takes a summary and a list of books and suggests connections.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { Connection, Textbook } from '@/types';

// Zod schema for the input to the flow
const ConnectionInputSchema = z.object({
  summary: z.string().describe('A summary of the content currently being studied.'),
  library: z.array(z.object({
    id: z.string(),
    title: z.string(),
  })).describe('A list of other books available in the user\'s library.'),
});

// Zod schema for a single connection suggestion
const ConnectionSchema = z.object({
  bookId: z.string().describe('The ID of the suggested book from the library.'),
  title: z.string().describe('The title of the suggested book.'),
  reason: z.string().describe('A one or two-sentence explanation of why this book is relevant to the summary provided.'),
});

// Zod schema for the list of suggestions
const ConnectionsSchema = z.object({
  connections: z.array(ConnectionSchema).describe('An array of 0-2 relevant textbook connections.'),
});


const connectionPrompt = ai.definePrompt({
    name: 'connectionPrompt',
    input: { schema: ConnectionInputSchema },
    output: { schema: ConnectionsSchema },
    prompt: `
      You are an expert research assistant with a talent for interdisciplinary thinking.
      A student has provided you with a summary of a specific topic they are currently studying from one textbook.
      You also have a list of the other textbooks in their digital library.

      Your task is to identify up to 2 of the most meaningful, non-obvious connections between the student's current topic and the other books in their library.
      For each connection, explain *why* it's relevant. For example, does another book offer a foundational concept, a different perspective, or a real-world application of the topic?
      
      Prioritize quality over quantity. A single, insightful connection is better than two weak ones.

      Do not suggest the book the student is currently reading. Focus only on the *other* books in the library.
      If no strong connections can be made, return an empty list.

      Current Topic Summary:
      ---
      {{{summary}}}
      ---

      Available Library Books:
      ---
      {{#each library}}
      - {{title}} (ID: {{id}})
      {{/each}}
      ---
    `,
});

const findConnectionsFlow = ai.defineFlow(
  {
    name: 'findConnectionsFlow',
    inputSchema: ConnectionInputSchema,
    outputSchema: ConnectionsSchema,
  },
  async (input) => {
    if (!input.summary || input.library.length === 0) {
        return { connections: [] };
    }
    const llmResponse = await connectionPrompt(input);
    return llmResponse.output || { connections: [] };
  }
);


export async function findConnections(input: z.infer<typeof ConnectionInputSchema>): Promise<Connection[]> {
  const result = await findConnectionsFlow(input);
  return result?.connections || [];
}
