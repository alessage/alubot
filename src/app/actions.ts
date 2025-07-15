'use server';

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
      content: { contentType: 'text', contentText: errorText },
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
    let botResponseText = '';
    let buttons: ChoiceButton[] = [];
    let currentSolution: string | undefined = undefined;

    if (Array.isArray(trace)) {
      const textMessages = trace
        .filter(t => (t.type === 'speak' || t.type === 'text') && t.payload?.message)
        .map(t => t.payload.message);

      if (textMessages.length > 0) {
        botResponseText = textMessages.join(' ');
      }

      const choiceTrace = trace.find(t => t.type === 'choice' && t.payload?.buttons);
      if (choiceTrace) {
        buttons = choiceTrace.payload.buttons.map((btn: any) => ({
          text: btn.name,
          payload: btn.request.payload,
        }));
      }

      // Check for a solution context for the dynamic content display
      const firstChoice = buttons.length > 0 ? buttons[0].text : undefined;
      currentSolution = firstChoice;

      if (!botResponseText && buttons.length === 0) {
        const isEnding = trace.some(t => t.type === 'end');
        if (isEnding) {
          botResponseText = "La nostra conversazione è terminata. Sentiti libero di iniziarne una nuova!";
        } else {
          console.warn("Ricevuta una traccia da Voiceflow senza un evento valido di tipo text/speak/choice:", trace);
          botResponseText = "Ho ricevuto una risposta inaspettata. Potresti riprovare?";
        }
      }
    }

    const contentResult = await displayContent({
      userInput: message,
      currentSolution,
    });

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
      content: { contentType: 'text', contentText: errorText },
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
