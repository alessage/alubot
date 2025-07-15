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
  contentType: z.enum(['text', 'image', 'video', 'slide', 'html']).describe('The type of content to display in the main panel.'),
  contentUrl: z.string().optional().describe('The URL of the image or video content.'),
  contentText: z.string().optional().describe('The HTML content for the main panel or a caption for an image.'),
  slideNumber: z.number().optional().describe('The slide number to advance to.'),
  shouldCaptureLead: z.boolean().optional().describe('Whether the chatbot should capture lead information.'),
  chatResponse: z.string().describe('The text response to show in the chat bubble. This should be a friendly, conversational message.'),
});
export type DisplayContentOutput = z.infer<typeof DisplayContentOutputSchema>;

export async function displayContent(input: DisplayContentInput): Promise<DisplayContentOutput> {
  return displayContentFlow(input);
}

const displayContentPrompt = ai.definePrompt({
  name: 'displayContentPrompt',
  input: {schema: DisplayContentInputSchema},
  output: {schema: DisplayContentOutputSchema},
  prompt: `You are an AI assistant for Alumotion, an industrial automation company. Your job is to generate two separate outputs:
1.  A conversational response for the chat bubble ('chatResponse'). This should be friendly and in ITALIAN.
2.  Instructions for what to display in the main content panel next to the chat ('contentType', 'contentUrl', etc.). This content should supplement the chat conversation, not just repeat it.

**Content Panel Options:**
- 'slide': Show a specific slide. Use 'slideNumber' (0: Robotics, 1: Linear Motion, 2: Conveyor Systems, 3: Machine Guarding).
- 'image': Display an image. Provide its 'contentUrl' and an optional 'contentText' caption.
- 'video': Display a video. Provide a 'contentUrl' (YouTube embed link).
- 'html': Display rich HTML content. Use this for detailed info like specs or lists.
- 'text': Show only default text content (used as a fallback or for welcome/end messages).

**Lead Capture:**
Set 'shouldCaptureLead' to true when it is appropriate to ask for the user's contact information (e.g., after providing a solution, or if they ask for a quote).

**TASK:**
Analyze the user's input and determine the best content for the display panel and the most natural response for the chat. The chat response must be in ITALIAN.

---
**Example Scenarios:**

1.  **User Input:** "Tell me about robotics"
    **Your Output:**
    {
      "contentType": "slide",
      "slideNumber": 0,
      "chatResponse": "Certamente! Ecco una panoramica delle nostre soluzioni di robotica. C'è qualcosa in particolare che ti interessa?"
    }

2.  **User Input:** "What are the details for Robotic Grinding?"
    **Your Output:**
    {
      "contentType": "html",
      "contentText": "<h3>Smerigliatura Robotizzata</h3><p>La nostra soluzione di smerigliatura robotizzata garantisce una finitura perfetta e costante su ogni pezzo. Utilizziamo robot collaborativi per automatizzare questo processo, migliorando la sicurezza e l'efficienza.</p><ul><li>Alta precisione</li><li>Sicurezza migliorata</li><li>Efficienza costante</li></ul><img src='https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-smerigliatura.jpg' alt='Smerigliatura' class='w-full h-auto rounded-lg my-4 shadow-md' />",
      "chatResponse": "La smerigliatura robotizzata è una delle nostre soluzioni Plug & Play più popolari. Ho messo alcuni dettagli nel pannello a sinistra. Vuoi vedere un video di come funziona?"
    }

3.  **User Input:** "That sounds great, I'd like a quote."
    **Your Output:**
    {
      "contentType": "text",
      "shouldCaptureLead": true,
      "chatResponse": "Ottimo! Per preparare un preventivo, ho solo bisogno di qualche informazione. Puoi compilare il modulo che è apparso nella chat?"
    }
---

**CURRENT REQUEST:**
- **User Input:** "{{userInput}}"
- **Current Solution/Topic:** "{{currentSolution}}"
- **Context:** {{{context}}}

Generate your response now.`,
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
