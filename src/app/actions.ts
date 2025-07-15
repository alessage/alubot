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

export async function getResponse(
  sessionId: string,
  message: string
): Promise<VoiceflowResponse> {
  console.log("Attempting to connect to Voiceflow...");
  console.log("Session ID:", sessionId);

  try {
    const voiceflowResult = await voiceflowIntegration({
      user_message: message,
      session_id: sessionId,
    });

    console.log("Voiceflow API Response:", JSON.stringify(voiceflowResult.response, null, 2));

    const trace = voiceflowResult.response;
    let buttons: ChoiceButton[] = [];
    let textResponse = '';
    let displayInstruction: any = { type: 'text' }; // Default instruction
    let shouldCaptureLead = false;

    if (Array.isArray(trace)) {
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
        
        // Robustly find the 'display' variable, whether it's in a code step or set via a variable.
        const displayVarSource = t.payload?.display || t.payload?.variables?.display;
        if (displayVarSource) {
            try {
                // Check if it's a string that needs parsing or already a JSON object
                if (typeof displayVarSource === 'string') {
                    displayInstruction = JSON.parse(displayVarSource);
                } else {
                    displayInstruction = displayVarSource;
                }
            } catch (e) {
                console.error("Failed to parse 'display' instruction from Voiceflow payload:", t.payload, e);
            }
        }

        if(t.payload?.variables?.shouldCaptureLead === true) {
          shouldCaptureLead = true;
        }
      }
    }
    
    textResponse = textResponse.trim();

    const contentResult = await displayContent({
      voiceflowText: textResponse,
      voiceflowButtons: buttons,
      displayInstruction: displayInstruction,
      userInput: message,
      shouldCaptureLead: shouldCaptureLead
    });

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
  return { success: true };
}
