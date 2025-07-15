'use server';

/**
 * @fileOverview Flow for formatting content based on instructions from Voiceflow.
 * This flow does NOT decide what to show, it only formats the output.
 * It can now also generate content for the main page when in "Agent Mode".
 *
 * - `displayContent`: Function to generate formatted HTML and chat responses.
 * - `DisplayContentInput`: Input type for the `displayContent` function.
 * - `DisplayContentOutput`: Output type for the `display-content` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// The input for the FLOW can accept complex types.
const DisplayContentInputSchema = z.object({
  userInput: z.string().describe('The original user input.'),
  voiceflowText: z.string().describe("The raw text response from Voiceflow."),
  displayInstruction: z.any().describe("A JSON object from Voiceflow with instructions on what to display in the chat panel (e.g., {type: 'image', url: '...'})."),
});
export type DisplayContentInput = z.infer<typeof DisplayContentInputSchema>;

const DisplayContentOutputSchema = z.object({
  mainPageContent: z.string().optional().describe('Full HTML content to be displayed on the main page, outside the chat interface. Use this for rich, interactive content like comparison tables or embedded videos when the user asks for it.'),
});
export type DisplayContentOutput = z.infer<typeof DisplayContentOutputSchema>;

export async function displayContent(input: DisplayContentInput): Promise<DisplayContentOutput> {
  return displayContentFlow(input);
}

// The prompt itself only accepts simple types that can be rendered in a string template.
const displayContentPrompt = ai.definePrompt({
  name: 'displayContentPrompt',
  input: {schema: z.object({
      userInput: z.string(),
      voiceflowText: z.string(),
      displayInstruction: z.string(), // The prompt expects a JSON string
    })
  },
  output: {schema: DisplayContentOutputSchema},
  prompt: `You are an AI assistant that ONLY generates rich HTML content for the main section of a webpage, based on user requests.
You will receive the user's input and the response from a primary chatbot (Voiceflow).

**Your ONLY TASK:**
- If the user's request explicitly asks for content that would be best displayed in a large format on the main page (e.g., "compare X and Y", "show me a video of Z", "give me technical specs"), you MUST generate rich, self-contained HTML for the 'mainPageContent' field.
- The HTML should be styled with Tailwind CSS classes (e.g., 'prose', 'grid', 'p-4', 'rounded-lg', 'bg-card').
- Examples:
    - For a comparison, generate a two-column table.
    - For a video, generate an 'iframe' embed.
    - For technical specs, use a definition list or a styled card.

**ABSOLUTE KEY RULES:**
1.  **DO NOT** generate any conversational text.
2.  **DO NOT** generate content for the chat panel itself.
3.  If the user's request DOES NOT require a rich main page display, return an empty object or a 'mainPageContent' field that is null or an empty string.

---
**Example Scenario:**

**INPUT FROM YOUR SYSTEM:**
{
  "userInput": "Confronta la smerigliatura e la saldatura",
  "voiceflowText": "Ecco un confronto tra le due soluzioni.",
  "displayInstruction": "{\\"type\\": \\"text\\"}"
}

**YOUR EXPECTED OUTPUT:**
{
  "mainPageContent": "<div class='grid md:grid-cols-2 gap-8 p-4'><div class='border rounded-lg p-4 bg-card shadow-md'><h3 class='text-xl font-bold mb-4 text-card-foreground'>Smerigliatura Robotizzata</h3><p class='text-muted-foreground'>La nostra soluzione garantisce una finitura perfetta e costante su ogni pezzo, aumentando la qualità e riducendo i tempi di lavorazione.</p><img src='https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-smerigliatura.jpg' alt='Smerigliatura Robotizzata' class='w-full h-auto rounded-lg mt-4 shadow-md' /></div><div class='border rounded-lg p-4 bg-card shadow-md'><h3 class='text-xl font-bold mb-4 text-card-foreground'>Saldatura Robotizzata</h3><p class='text-muted-foreground'>Aumenta la produttività e la sicurezza con i nostri sistemi di saldatura robotizzata, ideali per applicazioni precise e ripetitive.</p><img src='https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-saldatura.jpg' alt='Saldatura Robotizzata' class='w-full h-auto rounded-lg mt-4 shadow-md' /></div></div>"
}
---

**CURRENT REQUEST:**
- **User Input:** "{{userInput}}"
- **Voiceflow Raw Text:** "{{voiceflowText}}"
- **Voiceflow Display Instruction (as JSON string):** {{{displayInstruction}}}

Generate your formatted output now based *strictly* on these instructions.
`,
});

const displayContentFlow = ai.defineFlow(
  {
    name: 'displayContentFlow',
    inputSchema: DisplayContentInputSchema,
    outputSchema: DisplayContentOutputSchema,
  },
  async (input) => {
    // Helper to safely stringify the instruction for the prompt
    const displayInstructionString = JSON.stringify(input.displayInstruction || {});

    const { output } = await displayContentPrompt({
      userInput: input.userInput,
      voiceflowText: input.voiceflowText,
      displayInstruction: displayInstructionString,
    });
    
    // Fallback: if Genkit fails, return an empty object. The calling action will handle it.
    if (!output) {
      console.warn("Genkit flow failed to generate an output. Returning empty object.");
      return { };
    }

    return output;
  }
);
