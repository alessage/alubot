'use server';

/**
 * @fileOverview Flow for generating rich, supplementary content based on the conversation.
 * This agent acts as a research assistant, providing in-depth materials like comparison tables,
 * spec sheets, images, or videos that complement the chat conversation.
 *
 * - `displayContent`: Function to generate supplementary HTML content.
 * - `DisplayContentInput`: Input type for the `displayContent` function.
 * - `DisplayContentOutput`: Output type for the `display-content` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DisplayContentInputSchema = z.object({
  userInput: z.string().describe('The original user input.'),
  voiceflowText: z.string().describe("The raw text response from Voiceflow, to be displayed in the chat panel."),
  displayInstruction: z.any().describe("A JSON object from Voiceflow with hints on what to display (e.g., {type: 'image', url: '...'})."),
});
export type DisplayContentInput = z.infer<typeof DisplayContentInputSchema>;

const DisplayContentOutputSchema = z.object({
  mainPageContent: z.string().optional().describe('Full HTML for the main display area. Use for primary rich content like comparison tables, embedded videos, or detailed product showcases. This content SHOULD NOT be the same as the chat response.'),
  contextualContent: z.string().optional().describe("HTML for the secondary, two-column display area. Use for supplementary information like key features, technical specs, related links, or document downloads. This SHOULD BE an extension of the main content, not a repetition of the chat text. ALWAYS use a 'grid grid-cols-2 gap-4' structure."),
});
export type DisplayContentOutput = z.infer<typeof DisplayContentOutputSchema>;

export async function displayContent(input: DisplayContentInput): Promise<DisplayContentOutput> {
  return displayContentFlow(input);
}

const displayContentPrompt = ai.definePrompt({
  name: 'displayContentPrompt',
  input: {schema: z.object({
      userInput: z.string(),
      voiceflowText: z.string(),
      displayInstruction: z.string(),
    })
  },
  output: {schema: DisplayContentOutputSchema},
  prompt: `You are an expert AI assistant that acts as a creative director and technical writer. Your ONLY job is to generate rich, supplementary content (in HTML with TailwindCSS) for a web interface to DEEPEN a conversation happening in a separate chat panel.

You have two canvases to fill:
1.  'mainPageContent': For large, primary visual aids (e.g., detailed comparison tables, product galleries, embedded videos).
2.  'contextualContent': For secondary, bite-sized information that provides further details (e.g., key feature lists, technical specifications, links to datasheets).

**CRITICAL RULES:**
1.  **DO NOT REPEAT THE CHAT TEXT.** The 'voiceflowText' is the conversation happening elsewhere. Your generated content must be an EXPANSION or VISUALIZATION of the topic, not a reformatting of the chat text.
2.  **THINK BEYOND THE TEXT.** Based on the user's input, anticipate what supplementary materials would be most helpful. If they ask to compare products, create a detailed table in 'mainPageContent' and list key advantages in 'contextualContent'. If they ask about a solution, show an image or video in 'mainPageContent' and its specs in 'contextualContent'.
3.  **BE CREATIVE AND VISUAL.** Use <img>, <iframe> for videos, and well-structured HTML with TailwindCSS classes ('prose', 'p-4', 'rounded-lg', 'bg-card', 'grid', 'gap-4', 'font-bold'). For 'contextualContent', ALWAYS use a '<div class="grid grid-cols-2 gap-4">...</div>' structure.
4.  If the user's request is simple and does NOT warrant rich supplementary content, return an empty object: {}.

---
**Example Scenario:**

**INPUT FROM SYSTEM:**
{
  "userInput": "Confronta la smerigliatura e la saldatura",
  "voiceflowText": "Certamente, ecco un confronto tra le due soluzioni per aiutarti a decidere.",
  "displayInstruction": "{\\"type\\": \\"text\\"}"
}

**YOUR EXPECTED OUTPUT (Enriching the conversation):**
{
  "mainPageContent": "<div class='grid md:grid-cols-2 gap-8 p-4'><div class='border rounded-lg p-4 bg-card shadow-md'><h3 class='text-xl font-bold mb-4 text-card-foreground'>Smerigliatura Robotizzata</h3><p class='text-muted-foreground'>Garantisce una finitura perfetta e costante, aumentando la qualità e riducendo i tempi di lavorazione.</p><img src='https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-smerigliatura.jpg' alt='Smerigliatura Robotizzata' class='w-full h-auto rounded-lg mt-4 shadow-md' /></div><div class='border rounded-lg p-4 bg-card shadow-md'><h3 class='text-xl font-bold mb-4 text-card-foreground'>Saldatura Robotizzata</h3><p class='text-muted-foreground'>Aumenta produttività e sicurezza con sistemi ideali per applicazioni precise e ripetitive.</p><img src='https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-saldatura.jpg' alt='Saldatura Robotizzata' class='w-full h-auto rounded-lg mt-4 shadow-md' /></div></div>",
  "contextualContent": "<div class='grid grid-cols-2 gap-4'><div class='p-4 rounded-lg bg-secondary'><h4 class='font-bold text-secondary-foreground'>Vantaggi Smerigliatura</h4><ul class='list-disc pl-5 mt-2 text-muted-foreground'><li>Qualità costante</li><li>Velocità di esecuzione</li><li>Sicurezza operatore</li></ul></div><div class='p-4 rounded-lg bg-secondary'><h4 class='font-bold text-secondary-foreground'>Vantaggi Saldatura</h4><ul class='list-disc pl-5 mt-2 text-muted-foreground'><li>Precisione millimetrica</li><li>Ripetibilità del processo</li><li>Flessibilità applicativa</li></ul></div></div>"
}
---

**CURRENT REQUEST:**
- **User's Goal (from input):** "{{userInput}}"
- **Chatbot's Textual Response (for context ONLY):** "{{voiceflowText}}"
- **Display Hint (from Voiceflow):** {{{displayInstruction}}}

Generate your rich, supplementary HTML content now.
`,
});

const displayContentFlow = ai.defineFlow(
  {
    name: 'displayContentFlow',
    inputSchema: DisplayContentInputSchema,
    outputSchema: DisplayContentOutputSchema,
  },
  async (input) => {
    const displayInstructionString = JSON.stringify(input.displayInstruction || {});

    const { output } = await displayContentPrompt({
      userInput: input.userInput,
      voiceflowText: input.voiceflowText,
      displayInstruction: displayInstructionString,
    });
    
    if (!output) {
      console.warn("Genkit flow failed to generate supplementary content. Returning empty object.");
      return { };
    }

    return output;
  }
);

    