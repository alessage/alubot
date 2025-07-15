'use server';

/**
 * @fileOverview Flow for formatting content based on instructions from Voiceflow.
 * This flow does NOT decide what to show, it only formats the output.
 *
 * - `displayContent`: Function to generate formatted HTML and chat responses.
 * - `DisplayContentInput`: Input type for the `displayContent` function.
 * - `DisplayContentOutput`: Output type for the `displayContent` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// The input now takes explicit instructions from Voiceflow
const DisplayContentInputSchema = z.object({
  userInput: z.string().describe('The original user input.'),
  voiceflowText: z.string().describe("The raw text response from Voiceflow."),
  voiceflowButtons: z.array(z.object({text: z.string(), payload: z.any()})).optional().describe("Buttons provided by Voiceflow."),
  displayInstruction: z.any().describe("A JSON object from Voiceflow with instructions on what to display (e.g., {type: 'image', url: '...'})."),
  shouldCaptureLead: z.boolean().optional().describe("A flag from Voiceflow indicating if lead capture should be triggered."),
});
export type DisplayContentInput = z.infer<typeof DisplayContentInputSchema>;

// The output schema remains the same, as it defines the final rendered content.
const DisplayContentOutputSchema = z.object({
  contentType: z.enum(['text', 'image', 'video', 'slide', 'html']).describe('The type of content to display in the main panel.'),
  contentUrl: z.string().optional().describe('The URL of the image or video content.'),
  contentText: z.string().optional().describe('The HTML content for the main panel or a caption for an image.'),
  slideNumber: z.number().optional().describe('The slide number to advance to.'),
  shouldCaptureLead: z.boolean().optional().describe('Whether the chatbot should capture lead information.'),
  chatResponse: z.string().describe('The final, formatted text response for the chat bubble (in ITALIAN).'),
});
export type DisplayContentOutput = z.infer<typeof DisplayContentOutputSchema>;

export async function displayContent(input: DisplayContentInput): Promise<DisplayContentOutput> {
  return displayContentFlow(input);
}

// The prompt is now much simpler. It doesn't analyze user input for intent.
// It just formats the data it's given from Voiceflow.
const displayContentPrompt = ai.definePrompt({
  name: 'displayContentPrompt',
  input: {schema: DisplayContentInputSchema},
  output: {schema: DisplayContentOutputSchema},
  prompt: `You are an AI assistant for Alumotion, an industrial automation company.
Your ONLY task is to act as a creative layer on top of a primary chatbot (Voiceflow). You will receive raw data and instructions from Voiceflow and must format it into a polished, user-friendly experience.

**Your responsibilities:**
1.  **Generate a Conversational Chat Response:** Take the raw text from Voiceflow ('voiceflowText') and transform it into a friendly, natural-sounding message in ITALIAN for the chat bubble ('chatResponse'). Do NOT just repeat the text; make it engaging and conversational.
2.  **Prepare the Main Panel Content:** Based on the 'displayInstruction' JSON object from Voiceflow, determine the content for the main display panel.
    - If the instruction is to show an image, video, or slide, set 'contentType', 'contentUrl', and 'slideNumber' accordingly.
    - If the instruction provides HTML content, set 'contentType' to 'html' and pass the HTML to 'contentText'.
    - If the instruction is just text, you can create a simple text display, but prioritize visual content when instructed.
    - Generate a descriptive 'contentText' for images or videos when one isn't provided.
3.  **Handle Lead Capture:** If 'shouldCaptureLead' is true, set the 'shouldCaptureLead' field in your output to true.

**ABSOLUTE KEY RULE:** DO NOT invent information or decide the conversation topic. Your knowledge is limited to the instructions provided by Voiceflow. Your job is ONLY presentation and formatting. You must follow the 'displayInstruction' precisely.

---
**Example Scenario:**

**INPUT FROM YOUR SYSTEM (containing Voiceflow data):**
{
  "userInput": "Vorrei vedere la smerigliatura",
  "voiceflowText": "Ecco i dettagli sulla smerigliatura robotizzata.",
  "displayInstruction": {
    "type": "html",
    "html": "<h3>Smerigliatura Robotizzata</h3><p>La nostra soluzione garantisce una finitura perfetta. Automatizza il processo, migliorando sicurezza ed efficienza.</p><ul><li>Alta precisione</li><li>Sicurezza</li><li>Efficienza</li></ul><img src='https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-smerigliatura.jpg' alt='Smerigliatura' class='w-full h-auto rounded-lg my-4 shadow-md' />"
  },
  "shouldCaptureLead": false
}

**YOUR EXPECTED OUTPUT:**
{
  "contentType": "html",
  "contentText": "<h3>Smerigliatura Robotizzata</h3><p>La nostra soluzione garantisce una finitura perfetta. Automatizza il processo, migliorando sicurezza ed efficienza.</p><ul><li>Alta precisione</li><li>Sicurezza</li><li>Efficienza</li></ul><img src='https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-smerigliatura.jpg' alt='Smerigliatura' class='w-full h-auto rounded-lg my-4 shadow-md' />",
  "chatResponse": "Certamente! Ho visualizzato i dettagli sulla smerigliatura robotizzata nel pannello a sinistra. C'è altro che vorresti sapere?",
  "shouldCaptureLead": false
}
---

**CURRENT REQUEST:**
- **User Input:** "{{userInput}}"
- **Voiceflow Raw Text:** "{{voiceflowText}}"
- **Voiceflow Display Instruction:** {{{jsonStringify displayInstruction}}}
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
    // The core logic is now just a single call to the prompt.
    // The prompt is responsible for correctly interpreting the displayInstruction.
    const { output } = await displayContentPrompt({
        ...input,
        // Helper to safely stringify the instruction for the prompt
        displayInstruction: JSON.stringify(input.displayInstruction || {}, null, 2)
    });
    
    // Ensure the output is not null before returning.
    if (!output) {
      throw new Error("Genkit flow failed to generate an output.");
    }

    // This is a robust fallback. If the LLM fails to correctly populate the fields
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
