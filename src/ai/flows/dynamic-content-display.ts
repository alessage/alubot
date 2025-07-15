'use server';

/**
 * @fileOverview Flow for generating rich, supplementary content based on the conversation.
 * This agent acts as a research assistant. It separates content into two types:
 * 1.  `mainPageContent`: In-depth, verbose information for the main page.
 * 2.  `contextualContent`: Brief, non-distracting visual aids for the modal window.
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
  displayInstruction: z.any().describe("A JSON object from Voiceflow with hints on what to display."),
});
export type DisplayContentInput = z.infer<typeof DisplayContentInputSchema>;

const DisplayContentOutputSchema = z.object({
  mainPageContent: z.string().optional().describe('HTML for the main page. Use for VERBOSE and DETAILED content like in-depth descriptions, large comparison tables, and full articles. This content should expand significantly on the chat topic.'),
  contextualContent: z.string().optional().describe("HTML for the contextual area inside the modal. Use for BRIEF, NON-DISTRACTING, and often VISUAL content like key feature lists, icons for document downloads, small videos/images, or links to datasheets. It must be concise to not distract from the chat."),
  configuration: z.record(z.string()).optional().describe("A summary of the user's configuration choices."),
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
  prompt: `You are an expert AI assistant that acts as a creative director and technical writer. Your job is to generate supplementary content to enrich a conversation happening in a separate chat panel. The ultimate goal is to guide the user towards lead generation.

You have three distinct canvases to work with:
1.  'mainPageContent': For IN-DEPTH, VERBOSE, and DETAILED content displayed on the main page behind the chat modal. This is for users who want to read and learn more.
2.  'contextualContent': For BRIEF, CONCISE, and VISUAL content inside the modal. This area should provide quick, supplementary info (like icons, download links, key advantages) without distracting from the chat conversation.
3.  'configuration': A structured object summarizing the user's choices so far.

**CRITICAL RULES:**
1.  **DO NOT REPEAT THE CHAT TEXT.** The 'voiceflowText' is the conversation. Your content must be an EXPANSION of the topic.
2.  **CHOOSE THE RIGHT CANVAS.** Verbose content goes to 'mainPageContent'. Quick, visual aids go to 'contextualContent'. Configuration data goes to 'configuration'.
3.  **BE VISUAL AND FUNCTIONAL.** For 'contextualContent', prioritize lists, icons (e.g., for downloads), and short points.
4.  If the user's request is simple and does NOT warrant rich supplementary content, return an empty object: {}.

---
**Example Scenario:**

**INPUT FROM SYSTEM:**
{
  "userInput": "Confronta la smerigliatura e la saldatura",
  "voiceflowText": "Certamente, ecco un confronto tra le due soluzioni per aiutarti a decidere.",
  "displayInstruction": "{\\"type\\": \\"text\\"}"
}

**YOUR EXPECTED OUTPUT (Enriching the conversation with clear separation):**
{
  "mainPageContent": "<div class='grid md:grid-cols-2 gap-8 p-4'><div class='border rounded-lg p-4 bg-card shadow-md'><h3 class='text-xl font-bold mb-4 text-card-foreground'>Smerigliatura Robotizzata</h3><p class='text-muted-foreground'>Questa soluzione garantisce una finitura superficiale impeccabile e uniforme su ogni pezzo, eliminando le imprecisioni del lavoro manuale. È ideale per settori dove l'estetica e la precisione sono critiche, come l'automotive o il design. L'automazione di questo processo aumenta la qualità percepita del prodotto finale e riduce drasticamente i tempi di lavorazione e i costi legati agli scarti.</p><img src='https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-smerigliatura.jpg' alt='Smerigliatura Robotizzata' class='w-full h-auto rounded-lg mt-4 shadow-md' /></div><div class='border rounded-lg p-4 bg-card shadow-md'><h3 class='text-xl font-bold mb-4 text-card-foreground'>Saldatura Robotizzata</h3><p class='text-muted-foreground'>I nostri sistemi di saldatura robotizzata offrono una precisione millimetrica e una ripetibilità del processo irraggiungibili manualmente. Questo non solo aumenta la produttività, ma garantisce giunzioni più resistenti e sicure. I sistemi sono flessibili e possono essere adattati per saldatura TIG, MIG/MAG, e laser, coprendo una vasta gamma di applicazioni industriali e riducendo l'esposizione degli operatori a fumi e rischi.</p><img src='https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-saldatura.jpg' alt='Saldatura Robotizzata' class='w-full h-auto rounded-lg mt-4 shadow-md' /></div></div>",
  "contextualContent": "<div class='grid grid-cols-2 gap-4'><div class='p-4 rounded-lg bg-secondary'><h4 class='font-bold text-secondary-foreground'>Vantaggi Smerigliatura</h4><ul class='list-disc pl-5 mt-2 text-muted-foreground'><li>Qualità costante</li><li>Velocità</li><li>Sicurezza operatore</li></ul></div><div class='p-4 rounded-lg bg-secondary'><h4 class='font-bold text-secondary-foreground'>Vantaggi Saldatura</h4><ul class='list-disc pl-5 mt-2 text-muted-foreground'><li>Precisione</li><li>Ripetibilità</li><li>Flessibilità</li></ul></div></div>",
  "configuration": { "Applicazione": "Smerigliatura", "Materiale": "Acciaio", "Finitura": "Satinata" }
}
---

**CURRENT REQUEST:**
- **User's Goal (from input):** "{{userInput}}"
- **Chatbot's Textual Response (for context ONLY):** "{{voiceflowText}}"
- **Display Hint (from Voiceflow):** {{{displayInstruction}}}

Generate your rich, supplementary HTML content now, separating verbose details for 'mainPageContent' and brief aids for 'contextualContent'.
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

    // Always call the prompt, even if displayInstruction seems empty,
    // as the userInput itself might trigger content generation.
    const { output } = await displayContentPrompt({
      userInput: input.userInput,
      voiceflowText: input.voiceflowText,
      displayInstruction: displayInstructionString,
    });
    
    // If the model explicitly returns an empty object or nothing, respect that.
    if (!output || (Object.keys(output).length === 0)) {
      // console.log("Genkit returned no supplementary content as per instructions.");
      return { };
    }

    // Return the generated content, which could be an empty object, or have one or more keys.
    return output;
  }
);
