'use server';

import { voiceflowIntegration } from '@/ai/flows/voiceflow-integration';
import { displayContent, type DisplayContentOutput } from '@/ai/flows/dynamic-content-display';
import { z } from 'zod';

const voiceflowApiKey = process.env.VOICEFLOW_API_KEY;
const voiceflowProjectId = process.env.VOICEFLOW_PROJECT_ID;

export async function getResponse(
  sessionId: string,
  message: string,
  currentSolution?: string,
  context?: Record<string, any>
): Promise<{ sessionId: string; content: DisplayContentOutput, botResponseText: string }> {

  console.log("Attempting to connect to Voiceflow...");
  console.log("Session ID:", sessionId);
  console.log("Using Project ID:", voiceflowProjectId ? 'Yes' : 'No');
  
  if (!voiceflowApiKey || !voiceflowProjectId) {
    console.error('Voiceflow API key or Project ID is not set in environment variables.');
    // Return a mock response or error state
    return {
      sessionId,
      botResponseText: 'The chatbot is not configured. Please contact support.',
      content: {
        contentType: 'text',
        contentText: 'The chatbot is not configured. Please contact support.',
      },
    };
  }

  try {
    const voiceflowResult = await voiceflowIntegration({
      api_key: voiceflowApiKey,
      project_id: voiceflowProjectId,
      user_message: message,
      session_id: sessionId,
    });

    console.log("Voiceflow API Response:", JSON.stringify(voiceflowResult.response, null, 2));

    let botResponseText = 'An error occurred while processing your request.';
    const trace = voiceflowResult.response as any[];
    
    if (Array.isArray(trace) && trace.length > 0) {
      // Find the last text or speak trace
      const reversedTrace = [...trace].reverse();
      const textTrace = reversedTrace.find(t => t.type === 'text' || t.type === 'speak');
      if (textTrace) {
          botResponseText = textTrace.payload.message;
      } else if (trace.some(t => t.type === 'end')) {
          botResponseText = "Our conversation has ended. Feel free to start a new one!";
      }
    } else {
        console.warn("Received an empty or invalid trace from Voiceflow:", trace);
        botResponseText = "I received an unexpected response. Could you please try again?";
    }

    const contentResult = await displayContent({
      userInput: message,
      currentSolution,
      context: { ...context, voiceflowTrace: voiceflowResult.response },
    });

    return {
      sessionId: voiceflowResult.session_id,
      content: contentResult,
      botResponseText,
    };
  } catch (error) {
    console.error("Error during Voiceflow API call:", error);
    return {
      sessionId,
      botResponseText: "I'm having trouble connecting to my services. Please try again in a moment.",
      content: {
        contentType: 'text',
        contentText: "I'm having trouble connecting to my services. Please try again in a moment.",
      },
    };
  }
}

const leadSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email."),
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
