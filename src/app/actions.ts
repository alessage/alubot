'use server';

import { voiceflowIntegration } from '@/ai/flows/voiceflow-integration';
import { displayContent, type DisplayContentOutput } from "@/ai/flows/dynamic-content-display";
import type { ChoiceButton } from '@/lib/types';
import { z } from 'zod';

type VoiceflowResponse = {
  sessionId: string;
  botResponseText: string;
  buttons: ChoiceButton[];
  content: DisplayContentOutput;
};

// This function now orchestrates the flow:
// 1. Get raw response and instructions from Voiceflow.
// 2. Pass those instructions to Genkit (displayContent) to format the final output.
export async function getResponse(
  sessionId: string,
  message: string
): Promise<VoiceflowResponse> {
  console.log("Attempting to connect to Voiceflow...");
  console.log("Session ID:", sessionId);

  try {
    const voiceflowApiKey = process.env.VOICEFLOW_API_KEY;
    const voiceflowProjectId = process.env.VOICEFLOW_PROJECT_ID;

    if (!voiceflowApiKey || !voiceflowProjectId || voiceflowApiKey.includes('INSERISCI') || voiceflowProjectId.includes('INSERISCI')) {
      console.error("Voiceflow API Key or Project ID are not configured in next.config.ts");
      throw new Error("Voiceflow credentials not configured.");
    }

    // Pass credentials explicitly to the Genkit flow
    const voiceflowResult = await voiceflowIntegration({
      user_message: message,
      session_id: sessionId,
      apiKey: voiceflowApiKey,
      projectId: voiceflowProjectId,
    });

    console.log("Voiceflow API Response:", JSON.stringify(voiceflowResult.response, null, 2));

    const trace = voiceflowResult.response;
    let buttons: ChoiceButton[] = [];
    let textResponse = '';
    let displayInstruction: any = { type: 'text' }; // Default to text
    let shouldCaptureLead = false;


    if (Array.isArray(trace)) {
      // Extract text, choices, and display instructions from the Voiceflow trace
      for (const t of trace) {
        if (t.type === 'text' && t.payload?.message) {
          textResponse += t.payload.message + '\n';
        }
        if (t.type === 'choice' && t.payload?.buttons) {
          buttons = t.payload.buttons.map((btn: any) => ({
            text: btn.name,
            payload: btn.request.payload,
          }));
        }
        // Look for a custom code payload or a variable with display instructions
        if ((t.type === 'code' && t.payload?.display) || (t.payload?.variables?.display)) {
            try {
                const displayVar = t.payload.display || t.payload.variables.display;
                if (typeof displayVar === 'string') {
                    displayInstruction = JSON.parse(displayVar);
                } else {
                    displayInstruction = displayVar;
                }
            } catch (e) {
                console.error("Failed to parse display instruction from Voiceflow:", e);
                // Keep default display instruction
            }
        }
        if (t.type === 'stream' && t.payload?.src) {
           // Handle potential stream data if needed in the future
        }

        // Check for lead capture flag from Voiceflow
        if(t.payload?.variables?.shouldCaptureLead === true) {
          shouldCaptureLead = true;
        }
      }
    }
    
    textResponse = textResponse.trim();

    // Now, call Genkit ONLY to format the output based on Voiceflow's instructions
    const contentResult = await displayContent({
      voiceflowText: textResponse,
      voiceflowButtons: buttons,
      displayInstruction: displayInstruction,
      userInput: message,
      shouldCaptureLead: shouldCaptureLead
    });

    // The final bot response text comes from Genkit's formatted output
    const botResponseText = contentResult.chatResponse;

    return {
      sessionId: voiceflowResult.session_id,
      botResponseText,
      buttons,
      content: contentResult,
    };
  } catch (error) {
    console.error("Error during API call to Voiceflow or Genkit:", error);
    const errorText = "Sto riscontrando problemi a connettermi ai miei servizi. Riprova tra qualche istante.";
    return {
      sessionId,
      botResponseText: errorText,
      buttons: [],
      content: { contentType: 'text', contentText: errorText, chatResponse: errorText },
    };
  }
}

const leadSchema = z.object({
  name: z.string().min(2, "Il nome deve contenere almeno 2 caratteri."),
  email: z.string().email("Inserisci un'email valida."),
  company: z.string().optional(),
  message: z.string().optional(),
});

export async function submitLead(data: z.infer<typeof leadSchema>) {
  const parsed = leadSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten() };
  }

  console.log("Lead Submitted:", parsed.data);
  // In a real application, you would send this data to a CRM, database, or API endpoint.
  return { success: true };
}
