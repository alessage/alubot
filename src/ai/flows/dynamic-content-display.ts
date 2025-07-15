'use server';

/**
 * @fileOverview Flow for dynamically displaying content (text, images, videos, HTML) based on user responses.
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
  contentType: z.enum(['text', 'image', 'video', 'slide', 'html']).describe('The type of content to display.'),
  contentUrl: z.string().optional().describe('The URL of the content, if applicable.'),
  contentText: z.string().optional().describe('The text or HTML content to display.'),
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
  prompt: `You are an AI assistant for Alumotion, a company specializing in industrial automation solutions.
Your task is to decide what content to show in the main display panel next to the chat, and also format the response text for the chat bubble itself.
The content should be relevant to the user's query and the current topic of conversation. The response should be in ITALIAN.

You can choose to display:
- 'slide': Show a specific slide from the main carousel. Use 'slideNumber' to specify the index (0 for Robotics, 1 for Linear Motion, 2 for Conveyor Systems, 3 for Machine Guarding).
- 'image': Display a specific image. Provide a 'contentUrl' and optional 'contentText' for the caption.
- 'video': Display a video. Provide a 'contentUrl' for a YouTube embed link.
- 'html': Format the response as a rich HTML block. This is the preferred method for detailed answers. Use tags like <h3>, <p>, <ul>, <li>, and <strong> to structure the information elegantly. You can embed images using <img src='...' alt='...' class='w-full h-auto rounded-lg my-4 shadow-md' />. Ensure all HTML is well-formed.
- 'text': For very short messages, show only default text content.

You can also decide if it's a good time to ask for the user's contact information by setting 'shouldCaptureLead' to true. For example, after providing a detailed solution or if the user asks to be contacted.

User Input: "{{userInput}}"
Current Solution/Topic: "{{currentSolution}}"

Analyze the input and respond with the most appropriate content type and data.

Examples:
- If user says "Tell me about robotics", you should respond with: { "contentType": "slide", "slideNumber": 0 }
- If user asks for details about "Smerigliatura", respond with: { "contentType": "html", "contentText": "<h3>Smerigliatura Robotizzata</h3><p>La nostra soluzione di smerigliatura robotizzata garantisce una finitura perfetta e costante su ogni pezzo. Utilizziamo robot collaborativi per automatizzare questo processo, migliorando la sicurezza e l'efficienza.</p><img src='https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-smerigliatura.jpg' alt='Smerigliatura' class='w-full h-auto rounded-lg my-4 shadow-md' />" }
- If user asks for a video, respond with: { "contentType": "video", "contentUrl": "https://www.youtube.com/embed/dQw4w9WgXcQ" }
- If the conversation seems to be concluding or the user requests a quote, respond with: { "shouldCaptureLead": true, "contentType": "text" }

Based on the user's input, determine the type of content to display and provide the relevant content URL or text. The response must be in Italian.

User Input: {{{userInput}}}
Current Solution: {{{currentSolution}}}
Context: {{{context}}}

Consider whether or not the chatbot should capture lead information at this point in the conversation.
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
