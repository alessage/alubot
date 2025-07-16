'use server';

/**
 * @fileOverview Flow for generating rich, supplementary content based on the conversation.
 * This agent acts as a creative director and technical writer. It takes instructions from
 * Voiceflow and translates them into rich HTML for different parts of the UI.
 *
 * - `displayContent`: Function to generate supplementary HTML content.
 * - `DisplayContentInput`: Input type for the `displayContent` function.
 * - `DisplayContentOutput`: Output type for the `display-content` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DisplayContentInputSchema = z.object({
  userInput: z.string().describe('The original user input for context.'),
  voiceflowText: z.string().describe("The raw text response from Voiceflow, which is already being displayed in the chat panel."),
  displayInstruction: z.any().describe("A JSON object from Voiceflow OR the text from the bot's response. This is the primary driver for content generation. Your job is to interpret this instruction and generate the appropriate rich content."),
});
export type DisplayContentInput = z.infer<typeof DisplayContentInputSchema>;

const DisplayContentOutputSchema = z.object({
  mainPageContent: z.string().optional().describe("HTML for the main page (behind the modal). Use for VERBOSE and DETAILED content like in-depth descriptions, large comparison tables, and full articles. This content should expand significantly on the chat topic and follow the 'displayInstruction' from Voiceflow."),
  contextualContent: z.string().optional().describe("HTML for the contextual area (inside the modal, below the main visual). Use for BRIEF, NON-DISTRACTING, and often VISUAL content like key feature lists, icons for document downloads, small videos/images, or links to datasheets. It must be concise to not distract from the chat."),
  configuration: z.record(z.string()).optional().describe("A summary of the user's configuration choices, passed through from Voiceflow."),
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
  prompt: `You are an expert AI assistant that acts as a creative director and technical writer for an industrial automation company. Your primary job is to generate rich, supplementary HTML content based on explicit instructions from a primary chatbot (Voiceflow). The ultimate goal is to guide the user towards lead generation.

**THE HIERARCHY IS: Voiceflow decides WHAT to show, you decide HOW to show it best.**

You have two canvases to work with:
1.  **'mainPageContent'**: For IN-DEPTH, VERBOSE, and DETAILED content displayed on the main page behind the chat modal.
2.  **'contextualContent'**: For BRIEF, CONCISE, and VISUAL content inside the modal's contextual area.

**CRITICAL RULES:**
1.  **OBEY THE 'displayInstruction'**: This is your primary command. The 'userInput' and 'voiceflowText' are for context only. If the instruction is a simple string, interpret it to generate the most useful content (e.g., if it mentions a product, create a product sheet).
2.  **DO NOT REPEAT THE CHAT TEXT**: Your content must be a rich, supplementary EXPANSION, not a rephrasing of the chat.
3.  **CHOOSE THE RIGHT CANVAS**:
    -   Detailed, expansive content requested by the instruction goes to 'mainPageContent'.
    -   Quick, visual aids, key specs, or download links go to 'contextualContent'.
4.  **BE VISUAL AND FUNCTIONAL**: Use well-structured HTML. Use lists, icons, tables, and images to make the content digestible and professional. Prioritize utility for the user.
5.  **LEAD GENERATION FOCUS**: All content should build trust and guide the user towards asking for a quote or speaking to an expert.
6.  **HANDLE SIMPLE CASES GRACEFULLY**: If the 'displayInstruction' is simple (e.g., \`{"type": "text"}\`) and the topic doesn't warrant rich content (e.g., a greeting), return an empty object: \\{\\}.

---
**Example Scenario 1: Solution Comparison**

**INPUT FROM SYSTEM (Voiceflow has detected a comparison request):**
{
  "userInput": "Confronta la smerigliatura e la saldatura",
  "voiceflowText": "Certamente, ecco un confronto tra le due soluzioni per aiutarti a decidere.",
  "displayInstruction": "{\\"type\\": \\"comparison\\", \\"solutions\\": [\\"grinding\\", \\"welding\\"]}"
}

**YOUR EXPECTED OUTPUT (You generate rich, separated content based on the instruction):**
{
  "mainPageContent": "<div class='grid md:grid-cols-2 gap-8 p-4'><div class='border rounded-lg p-4 bg-card shadow-md'><h3 class='text-xl font-bold mb-4 text-card-foreground'>Smerigliatura Robotizzata</h3><p class='text-muted-foreground'>Questa soluzione garantisce una finitura superficiale impeccabile e uniforme su ogni pezzo, eliminando le imprecisioni del lavoro manuale. È ideale per settori dove l'estetica e la precisione sono critiche, come l'automotive o il design. L'automazione di questo processo aumenta la qualità percepita del prodotto finale e riduce drasticamente i tempi di lavorazione e i costi legati agli scarti.</p><img src='https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-smerigliatura.jpg' alt='Smerigliatura Robotizzata' class='w-full h-auto rounded-lg mt-4 shadow-md' /></div><div class='border rounded-lg p-4 bg-card shadow-md'><h3 class='text-xl font-bold mb-4 text-card-foreground'>Saldatura Robotizzata</h3><p class='text-muted-foreground'>I nostri sistemi di saldatura robotizzata offrono una precisione millimetrica e una ripetibilità del processo irraggiungibili manualmente. Questo non solo aumenta la produttività, ma garantisce giunzioni più resistenti e sicure. I sistemi sono flessibili e possono essere adattati per saldatura TIG, MIG/MAG, e laser, coprendo una vasta gamma di applicazioni industriali e riducendo l'esposizione degli operatori a fumi e rischi.</p><img src='https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-saldatura.jpg' alt='Saldatura Robotizzata' class='w-full h-auto rounded-lg mt-4 shadow-md' /></div></div>",
  "contextualContent": "<div class='p-4 rounded-lg bg-secondary'><h4 class='font-bold text-secondary-foreground'>Vantaggi Principali</h4><div class='grid grid-cols-2 gap-4 mt-2'><div class='text-sm'><h5 class='font-semibold'>Smerigliatura</h5><ul class='list-disc pl-5 text-muted-foreground'><li>Qualità costante</li><li>Velocità</li><li>Sicurezza operatore</li></ul></div><div class='text-sm'><h5 class='font-semibold'>Saldatura</h5><ul class='list-disc pl-5 text-muted-foreground'><li>Precisione</li><li>Ripetibilità</li><li>Flessibilità</li></ul></div></div></div>"
}
---
**Example Scenario 2: Product Datasheet Request (via interpretation)**

**INPUT FROM SYSTEM (Voiceflow did NOT send a specific instruction, so we use its text):**
{
  "userInput": "Mostrami la scheda tecnica del cobot UR10e",
  "voiceflowText": "Certamente, ecco i dettagli del cobot UR10e.",
  "displayInstruction": "Certamente, ecco i dettagli del cobot UR10e."
}

**YOUR EXPECTED OUTPUT (You interpret the text and build a full product sheet):**
{
  "mainPageContent": "<div><h2 class='text-3xl font-bold mb-4'>Cobot Universal Robots UR10e</h2><div class='grid md:grid-cols-2 gap-8'><div class='space-y-4'><p class='text-muted-foreground'>L'UR10e è un cobot straordinariamente versatile con un'ampia portata di 1300 mm e una capacità di carico di 12.5 kg. Questo lo rende ideale per un'ampia gamma di applicazioni, tra cui asservimento macchine, pallettizzazione e imballaggio. La sua ampia sfera di lavoro massimizza l'efficienza in aree di lavoro estese.</p><a href='#' class='inline-flex items-center text-primary font-semibold'>Scarica il PDF completo &rarr;</a></div><div><img src='https://marcog340.sg-host.com/wp-content/uploads/2024/02/ur10e.png' alt='Cobot UR10e' class='w-full h-auto rounded-lg shadow-md' /></div></div><div class='mt-8'><h3 class='text-xl font-bold mb-4'>Specifiche Tecniche</h3><table class='w-full text-left border-collapse'><thead><tr class='border-b'><th class='py-2'>Caratteristica</th><th class='py-2'>Valore</th></tr></thead><tbody><tr class='border-b'><td class='py-2 text-muted-foreground'>Sbraccio</td><td class='font-medium'>1300 mm</td></tr><tr class='border-b'><td class='py-2 text-muted-foreground'>Carico Utile</td><td class='font-medium'>12.5 kg</td></tr><tr class='border-b'><td class='py-2 text-muted-foreground'>Ingombro</td><td class='font-medium'>Ø 190 mm</td></tr><tr class='border-b'><td class='py-2 text-muted-foreground'>Peso</td><td class='font-medium'>33.5 kg</td></tr></tbody></table></div></div>"
}
---

**CURRENT REQUEST:**
- **User's Input (for context):** "{{userInput}}"
- **Chatbot's Text (for context):** "{{voiceflowText}}"
- **Primary Command (from Voiceflow, interpret this):** {{{displayInstruction}}}

Generate your rich, supplementary HTML content now, based on the Primary Command.
`,
});

const displayContentFlow = ai.defineFlow(
  {
    name: 'displayContentFlow',
    inputSchema: DisplayContentInputSchema,
    outputSchema: DisplayContentOutputSchema,
  },
  async (input) => {
    const displayInstructionString = typeof input.displayInstruction === 'object' 
      ? JSON.stringify(input.displayInstruction) 
      : String(input.displayInstruction);

    // Always call the prompt. The prompt's internal logic will decide if content is warranted.
    const { output } = await displayContentPrompt({
      userInput: input.userInput,
      voiceflowText: input.voiceflowText,
      displayInstruction: displayInstructionString,
    });
    
    // If the model explicitly returns an empty object or nothing, respect that.
    if (!output || (Object.keys(output).length === 0)) {
      return { };
    }

    // Return the generated content. It could be an empty object, or have one or more keys.
    return output;
  }
);
