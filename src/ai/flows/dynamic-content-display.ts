'use server';

/**
 * @fileOverview Flow for dynamically displaying content (text, images, videos) based on user responses.
 *
 * - `displayContent`: Function to determine and return content based on user input.
 * - `DisplayContentInput`: Input type for the `displayContent` function.
 * - `DisplayContentOutput`: Output type for the `displayContent` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DisplayContentInputSchema = z.object({
  userInput: z.string().describe('The user input from the chatbot interface.'),
  currentSolution: z.string().optional().describe('The current solution being discussed.'),
  context: z.record(z.any()).optional().describe('Optional context to help the LLM.'),
});
export type DisplayContentInput = z.infer<typeof DisplayContentInputSchema>;

const DisplayContentOutputSchema = z.object({
  contentType: z.enum(['text', 'image', 'video', 'slide']).describe('The type of content to display.'),
  contentUrl: z.string().optional().describe('The URL of the content, if applicable.'),
  contentText: z.string().optional().describe('The text content to display, if applicable.'),
  slideNumber: z.number().optional().describe('The slide number to advance to, if applicable'),
  shouldCaptureLead: z.boolean().optional().describe('Whether the chatbot should capture lead information'),
});
export type DisplayContentOutput = z.infer<typeof DisplayContentOutputSchema>;

export async function displayContent(input: DisplayContentInput): Promise<DisplayContentOutput> {
  return displayContentFlow(input);
}

const displayContentPrompt = ai.definePrompt({
  name: 'displayContentPrompt',
  input: {schema: DisplayContentInputSchema},
  output: {schema: DisplayContentOutputSchema},
  prompt: `Based on the user's input and the current solution being discussed, determine the type of content to display (text, image, video, or slide) and provide the relevant content URL or text.

User Input: {{{userInput}}}
Current Solution: {{{currentSolution}}}
Context: {{{context}}}

Consider whether or not the chatbot should capture lead information at this point in the conversation.

Output the response in JSON format:
{
  "contentType": "<text | image | video | slide>",
  "contentUrl": "<url>",
  "contentText": "<text>",
  "slideNumber": <number>,
  "shouldCaptureLead": <boolean>
}
`,
});

const displayContentFlow = ai.defineFlow(
  {
    name: 'displayContentFlow',
    inputSchema: DisplayContentInputSchema,
    outputSchema: DisplayContentOutputSchema,
  },
  async input => {
    const {output} = await displayContentPrompt(input);
    return output!;
  }
);
