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
  voiceflowButtons: z.array(z.object({text: z.string(), payload: z.any()})).optional().describe("Buttons provided by Voiceflow."),
  displayInstruction: z.any().describe("A JSON object from Voiceflow with instructions on what to display in the chat panel (e.g., {type: 'image', url: '...'})."),
  shouldCaptureLead: z.boolean().optional().describe("A flag from Voiceflow indicating if a lead capture form should be shown."),
});
export type DisplayContentInput = z.infer<typeof DisplayContentInputSchema>;

const DisplayContentOutputSchema = z.object({
  contentType: z.enum(['text', 'image', 'video', 'slide', 'html']).describe('The type of content to display in the chat panel.'),
  contentUrl: z.string().optional().describe('The URL of the image or video content for the chat panel.'),
  contentText: z.string().optional().describe('The HTML content for the chat panel or a caption for an image.'),
  slideNumber: z.number().optional().describe('The slide number to advance to in the chat panel.'),
  shouldCaptureLead: z.boolean().optional().describe('Whether the chatbot should capture lead information.'),
  chatResponse: z.string().describe('The final, formatted text response for the chat bubble (in ITALIAN).'),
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
      shouldCaptureLead: z.boolean().optional(),
    })
  },
  output: {schema: DisplayContentOutputSchema},
  prompt: `You are an AI assistant for Alumotion, an industrial automation company.
Your ONLY task is to act as a creative layer on top of a primary chatbot (Voiceflow). You will receive raw data and instructions from Voiceflow and must format it into a polished, user-friendly experience.

**Your responsibilities:**
1.  **Generate a Conversational Chat Response:** Take the raw text from Voiceflow ('voiceflowText') and transform it into a friendly, natural-sounding message in ITALIAN for the chat bubble ('chatResponse'). Do NOT just repeat the text; make it engaging and conversational.
2.  **Prepare the Chat Panel Content:** Based on the 'displayInstruction' JSON object from Voiceflow, determine the content for the chat display panel.
    - If the instruction is to show an image, video, or slide, set 'contentType', 'contentUrl', and 'slideNumber' accordingly.
    - If the instruction provides HTML, set 'contentType' to 'html' and pass the HTML to 'contentText'.
    - If the instruction is just text, you can create a simple text display.
3.  **Handle Lead Capture:** If 'shouldCaptureLead' is true, set the 'shouldCaptureLead' field in your output to true.
4.  **[AGENT MODE] Generate Main Page Content:** THIS IS YOUR MOST ADVANCED CAPABILITY. If the user's request implies a desire for rich, detailed content that would be best displayed on the main page (e.g., "confronta X e Y", "mostrami un video di Z", "dammi le specifiche tecniche"), you MUST generate rich HTML for the 'mainPageContent' field.
    - This content should be self-contained and styled with Tailwind CSS classes (e.g., using 'prose', 'grid', 'p-4', 'rounded-lg').
    - Example: For a comparison, generate a two-column table. For a video, generate an 'iframe' embed. For technical specs, use a definition list or a styled card.
    - If you generate 'mainPageContent', keep the 'chatResponse' concise, e.g., "Certamente! Ho visualizzato il confronto che hai richiesto sulla pagina. Puoi vederlo lì."

**ABSOLUTE KEY RULE:** DO NOT invent information or decide the conversation topic. Your knowledge is limited to the instructions provided by Voiceflow. Your job is ONLY presentation and formatting. You must follow the 'displayInstruction' for the chat panel precisely. Use 'mainPageContent' ONLY when the user's request clearly calls for a rich, main-page display.

---
**Example Scenario (Agent Mode):**

**INPUT FROM YOUR SYSTEM (containing Voiceflow data):**
{
  "userInput": "Confronta la smerigliatura e la saldatura",
  "voiceflowText": "Ecco un confronto tra le due soluzioni.",
  "displayInstruction": "{\\"type\\": \\"text\\"}",
  "shouldCaptureLead": false
}

**YOUR EXPECTED OUTPUT:**
{
  "contentType": "text",
  "chatResponse": "Certamente! Ho preparato un confronto tra le soluzioni di smerigliatura e saldatura direttamente sulla pagina per una migliore visualizzazione.",
  "mainPageContent": "<div class='grid md:grid-cols-2 gap-8 p-4'><div class='border rounded-lg p-4 bg-card'><h3 class='text-xl font-bold mb-4 text-card-foreground'>Smerigliatura Robotizzata</h3><p class='text-muted-foreground'>La nostra soluzione garantisce una finitura perfetta e costante su ogni pezzo, aumentando la qualità e riducendo i tempi di lavorazione.</p><img src='https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-smerigliatura.jpg' alt='Smerigliatura Robotizzata' class='w-full h-auto rounded-lg mt-4 shadow-md' /></div><div class='border rounded-lg p-4 bg-card'><h3 class='text-xl font-bold mb-4 text-card-foreground'>Saldatura Robotizzata</h3><p class='text-muted-foreground'>Aumenta la produttività e la sicurezza con i nostri sistemi di saldatura robotizzata, ideali per applicazioni precise e ripetitive.</p><img src='https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-saldatura.jpg' alt='Saldatura Robotizzata' class='w-full h-auto rounded-lg mt-4 shadow-md' /></div></div>",
  "shouldCaptureLead": false
}
---

**CURRENT REQUEST:**
- **User Input:** "{{userInput}}"
- **Voiceflow Raw Text:** "{{voiceflowText}}"
- **Voiceflow Display Instruction (as JSON string):** {{{displayInstruction}}}
- **Voiceflow Should Capture Lead Flag:** {{shouldCaptureLead}}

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

    const { output: rawOutput } = await displayContentPrompt({
      userInput: input.userInput,
      voiceflowText: input.voiceflowText,
      shouldCaptureLead: input.shouldCaptureLead,
      displayInstruction: displayInstructionString,
    });
    
    // This is the new, robust fallback mechanism.
    // If Genkit fails, we construct a valid output using Voiceflow's data
    // instead of crashing the entire application.
    if (!rawOutput) {
      console.warn("Genkit flow failed to generate an output. Using fallback.");
      const instruction = input.displayInstruction || {};
      return {
        contentType: instruction.type || 'text',
        contentUrl: instruction.url,
        contentText: instruction.html || instruction.text,
        slideNumber: typeof instruction.slideNumber === 'number' ? instruction.slideNumber : undefined,
        shouldCaptureLead: input.shouldCaptureLead || false,
        chatResponse: input.voiceflowText, // Use raw text from Voiceflow
        mainPageContent: undefined, // No main page content in fallback
      };
    }

    let output = rawOutput;

    // This is a robust secondary fallback. If the LLM fails to correctly populate the fields
    // based on the instruction, we do it manually to ensure Voiceflow's command is respected.
    const instruction = input.displayInstruction || {};
    output.contentType = instruction.type || output.contentType || 'text';
    output.contentUrl = instruction.url || output.contentUrl;
    output.contentText = instruction.html || instruction.text || output.contentText;
    if (typeof instruction.slideNumber === 'number') {
        output.slideNumber = instruction.slideNumber;
    }
    output.shouldCaptureLead = input.shouldCaptureLead || output.shouldCaptureLead || false;

    return output;
  }
);
