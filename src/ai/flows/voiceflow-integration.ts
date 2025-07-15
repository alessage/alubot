'use server';
/**
 * @fileOverview Integrates with Voiceflow to provide a conversational AI experience.
 *
 * - voiceflowIntegration - A function that initiates and manages the conversation with Voiceflow.
 * - VoiceflowIntegrationInput - The input type for the voiceflowIntegration function.
 * - VoiceflowIntegrationOutput - The return type for the voiceflowIntegration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceflowIntegrationInputSchema = z.object({
  user_message: z.string().describe('The user message to send to Voiceflow.'),
  session_id: z.string().optional().describe('The session ID to maintain conversation state.'),
});

export type VoiceflowIntegrationInput = z.infer<typeof VoiceflowIntegrationInputSchema>;

const VoiceflowIntegrationOutputSchema = z.object({
  response: z.any().describe('The raw response from the Voiceflow API.'),
  session_id: z.string().describe('The session ID to maintain conversation state.'),
});

export type VoiceflowIntegrationOutput = z.infer<typeof VoiceflowIntegrationOutputSchema>;

export async function voiceflowIntegration(input: VoiceflowIntegrationInput): Promise<VoiceflowIntegrationOutput> {
  return voiceflowIntegrationFlow(input);
}

const voiceflowIntegrationFlow = ai.defineFlow(
  {
    name: 'voiceflowIntegrationFlow',
    inputSchema: VoiceflowIntegrationInputSchema,
    outputSchema: VoiceflowIntegrationOutputSchema,
  },
  async input => {
    const {
      user_message,
      session_id,
    } = input;
    
    // Hardcoded credentials to ensure functionality
    const apiKey = 'VF.DM.68750adf64978a40d4cd4eb2.mw7X43h3EbSfF8t8';
    
    const userId = session_id || 'default-' + Math.random().toString(36).substring(7);

    try {
      const response = await fetch(`https://general-runtime.voiceflow.com/state/user/${userId}/interact`,
        {
          method: 'POST',
          headers: {
            'Authorization': apiKey,
            'Content-Type': 'application/json',
            'versionID': 'production'
          },
          body: JSON.stringify({
            action: {
              type: 'text',
              payload: user_message,
            },
            config: {
              stripSSML: true,
              stopAll: true,
              excludeTypes: ["block", "debug", "flow"]
            },
          }),
        });

      if (!response.ok) {
          const errorBody = await response.text();
          console.error(`Voiceflow API error (${response.status}): ${errorBody}`);
          throw new Error(`Voiceflow API request failed with status ${response.status}`);
      }
        
      const data = await response.json();
      
      return {
        response: data,
        session_id: userId,
      };
    } catch (error) {
        console.error("Failed to connect to Voiceflow API:", error);
        // Return a structured error response that the frontend can handle gracefully.
        return {
            response: [
                {
                    type: "text",
                    payload: {
                        message: "Al momento non riesco a raggiungere l'assistente. Per favore, riprova tra qualche istante.",
                    },
                },
            ],
            session_id: userId,
        };
    }
  }
);
