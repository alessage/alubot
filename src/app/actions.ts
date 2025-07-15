'use server';

import 'dotenv/config';
import { voiceflowIntegration } from '@/ai/flows/voiceflow-integration';
import { displayContent, type DisplayContentOutput } from "@/ai/flows/dynamic-content-display";
import type { ChoiceButton } from '@/lib/types';
import { z } from 'zod';

const voiceflowApiKey = process.env.VOICEFLOW_API_KEY;
const voiceflowProjectId = process.env.VOICEFLOW_PROJECT_ID;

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
  console.log("Tentativo di connessione a Voiceflow...");
  console.log("Session ID:", sessionId);
  console.log("Project ID in uso:", voiceflowProjectId ? 'Sì' : 'No');

  if (!voiceflowApiKey || !voiceflowProjectId) {
    console.error('La chiave API o l\'ID Progetto di Voiceflow non sono impostati nelle variabili d\'ambiente.');
    const errorText = 'Il chatbot non è configurato. Si prega di contattare il supporto.';
    return {
      sessionId,
      botResponseText: errorText,
      buttons: [],
      content: { contentType: 'text', contentText: errorText, chatResponse: errorText },
    };
  }

  try {
    const voiceflowResult = await voiceflowIntegration({
      api_key: voiceflowApiKey,
      project_id: voiceflowProjectId,
      user_message: message,
      session_id: sessionId,
    });

    console.log("Risposta API Voiceflow:", JSON.stringify(voiceflowResult.response, null, 2));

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
        if ((t.type === 'code' && t.payload?.display) || t.payload?.variables?.display) {
            try {
                displayInstruction = t.payload.display || JSON.parse(t.payload.variables.display);
            } catch (e) {
                console.error("Failed to parse display instruction from Voiceflow:", e);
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
    console.error("Errore durante la chiamata API a Voiceflow:", error);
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

  console.log("Lead Inviato:", parsed.data);
  // In un'applicazione reale, invieresti questi dati a un CRM, database o endpoint API.
  return { success: true };
}
