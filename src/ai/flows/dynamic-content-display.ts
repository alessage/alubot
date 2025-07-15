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
  contextualContent: z.string().optional().describe("Optional HTML content for a secondary, two-column display area. Use this for supplementary information like product specs, key features, or related links. It should be formatted with a 'grid grid-cols-2 gap-4' structure."),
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
  prompt: `You are an AI assistant that ONLY generates rich HTML content for a webpage, based on user requests and instructions from a primary chatbot (Voiceflow).

You have two areas you can populate:
1. 'mainPageContent': For large, primary content that takes over the main view (e.g., full comparison tables, embedded videos).
2. 'contextualContent': For smaller, supplementary information displayed in a two-column section below the main content (e.g., key specs, feature highlights).

**Your ONLY TASK:**
- Based on the user's request, decide if it's best to generate content for 'mainPageContent', 'contextualContent', or both.
- The HTML should be styled with Tailwind CSS classes (e.g., 'prose', 'p-4', 'rounded-lg', 'bg-card').
- For 'contextualContent', ALWAYS use a two-column grid structure like '<div class="grid grid-cols-2 gap-4">...</div>'.

**ABSOLUTE KEY RULES:**
1.  **DO NOT** generate any conversational text for the chat panel. The 'chatResponse' is handled elsewhere.
2.  If the user's request DOES NOT require rich HTML display, return an empty object or fields that are null/empty.

---
**Example Scenario:**

**INPUT FROM YOUR SYSTEM:**
{
  "userInput": "Confronta la smerigliatura e la saldatura",
  "voiceflowText": "Ecco un confronto tra le due soluzioni.",
  "displayInstruction": "{\\"type\\": \\"text\\"}"
}

**YOUR EXPECTED OUTPUT (Populating 'mainPageContent'):**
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
