'use server';

import { voiceflowIntegration } from '@/ai/flows/voiceflow-integration';
import { displayContent } from '@/ai/flows/dynamic-content-display';
import type { ChoiceButton, DisplayContentOutput, Message } from '@/lib/types';
import { z } from 'zod';

type VoiceflowResponse = {
  sessionId: string;
  botResponseText: string;
  buttons: ChoiceButton[];
  content: DisplayContentOutput;
  source: Message['source'];
};

export async function getResponse(
  sessionId: string,
  message: string,
  isAgentMode: boolean
): Promise<VoiceflowResponse> {
  console.log('--- Inizio getResponse ---');
  console.log('Session ID:', sessionId, 'Messaggio:', message, 'Agent Mode:', isAgentMode);

  try {
    const voiceflowResult = await voiceflowIntegration({
      user_message: message,
      session_id: sessionId,
    });
    
    // Gracefully handle empty or undefined responses from Voiceflow
    if (!voiceflowResult.response || voiceflowResult.response.length === 0) {
      console.error("Voiceflow returned an empty or undefined response.");
      const errorText = "Non ho ricevuto una risposta valida dall'assistente. Riprova.";
      return {
        sessionId,
        botResponseText: errorText,
        buttons: [],
        content: { contentType: 'text', chatResponse: errorText },
        source: 'voiceflow',
      };
    }

    console.log('Risposta da Voiceflow:', JSON.stringify(voiceflowResult.response, null, 2));

    const trace = voiceflowResult.response;
    let textResponse = '';
    let buttons: ChoiceButton[] = [];
    let displayInstruction: any = null; 
    let shouldCaptureLead = false;
    let configuration: Record<string, string> | undefined = undefined;

    if (Array.isArray(trace)) {
      for (const item of trace) {
        if (item.type === 'text') {
          textResponse += (item.payload?.message || '') + '\n';
        }
        if (item.type === 'choice') {
          buttons = (item.payload?.buttons || []).map((btn: any) => ({
            text: btn.name,
            payload: btn.request.payload,
          }));
        }
        if (item.type === 'setV2') {
           if (item.payload?.display) {
             const displayData = item.payload.display;
             // Handle cases where 'display' might be a stringified JSON
             if (typeof displayData === 'string') {
               try {
                  const parsedInstruction = JSON.parse(displayData);
                  displayInstruction = parsedInstruction;
               } catch(e) {
                  console.error("Errore nel parsing di 'display', verrà trattato come testo semplice:", displayData, e);
                  displayInstruction = { type: 'text', text: displayData }; // Fallback
               }
             } else if (typeof displayData === 'object' && displayData !== null) {
                displayInstruction = displayData;
             } else {
                displayInstruction = { type: 'text', text: String(displayData) }; // Fallback for other types
             }
           }
           if (item.payload?.shouldCaptureLead === true) {
             shouldCaptureLead = true;
           }
           if (item.payload?.configuration && typeof item.payload.configuration === 'object') {
             configuration = item.payload.configuration;
           }
        }
      }
    }
    
    textResponse = textResponse.trim();
    if (!textResponse && buttons.length === 0 && !shouldCaptureLead) {
      const isTraceEnd = trace.some((item: any) => item.type === 'end');
      if (!isTraceEnd) {
        textResponse = "Ho ricevuto la tua richiesta, ma non ho un testo da mostrare. Prova a chiedere altro.";
      }
    }
    
    // Fallback if no display instruction is received from Voiceflow.
    // The agent will decide if the bot's text response warrants rich content.
    if (!displayInstruction) {
        displayInstruction = { type: 'text', text: textResponse }; 
    }

    const source: Message['source'] = 'voiceflow';

    // This is the BASE content, derived ONLY from Voiceflow.
    const finalContent: DisplayContentOutput = {
      contentType: displayInstruction.type || 'text',
      contentUrl: displayInstruction.url,
      contentText: displayInstruction.html || displayInstruction.text,
      slideNumber: typeof displayInstruction.slideNumber === 'number' ? displayInstruction.slideNumber : undefined,
      shouldCaptureLead: shouldCaptureLead,
      chatResponse: textResponse,
      configuration: configuration,
    };

    // If Agent Mode is on, call Genkit to enrich the content.
    // Genkit's role is to add mainPageContent and contextualContent based on Voiceflow's instructions.
    if (isAgentMode) {
        try {
            const genkitResult = await displayContent({
                userInput: message,
                voiceflowText: textResponse,
                displayInstruction: displayInstruction,
            });
            
            console.log('--- Contenuto arricchito da Genkit ---', genkitResult);
            
            // Merge Genkit's rich content into our final object
            if (genkitResult) {
                if (genkitResult.mainPageContent) {
                    finalContent.mainPageContent = genkitResult.mainPageContent;
                }
                if (genkitResult.contextualContent) {
                    finalContent.contextualContent = genkitResult.contextualContent;
                }
                // Genkit can also pass through or add to the configuration
                if (genkitResult.configuration) {
                    finalContent.configuration = {...(finalContent.configuration || {}), ...genkitResult.configuration};
                }
            }
        } catch (genkitError) {
            console.error("Errore nel flow di Genkit 'displayContent':", genkitError);
            // Don't crash the app, just log the error and proceed with Voiceflow's base content
        }
    }
    
    console.log('--- Contenuto finale inviato al frontend ---', finalContent);

    return {
      sessionId: voiceflowResult.session_id,
      botResponseText: finalContent.chatResponse, 
      buttons,
      content: finalContent,
      source: source, 
    };

  } catch (error) {
    console.error("ERRORE CRITICO in getResponse:", error);
    const errorText = "Sto riscontrando problemi a connettermi ai miei servizi. Riprova tra qualche istante.";
    return {
      sessionId,
      botResponseText: errorText,
      buttons: [],
      content: { contentType: 'text', chatResponse: errorText },
      source: 'voiceflow',
    };
  }
}

const leadSchema = z.object({
  name: z.string().min(2, "Il nome deve contenere almeno 2 caratteri."),
  email: z.string().email("Inserisci un'email valida."),
  company: z.string().optional(),
  configuration: z.record(z.string()).optional(),
});

export async function submitLead(data: z.infer<typeof leadSchema>) {
  const parsed = leadSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten() };
  }

  console.log("Lead Submitted:", parsed.data);
  // Here you would typically send the data to a CRM, an email service, or a database.
  // Example: await sendToCRM({ ...parsed.data });
  
  return { success: true };
}
