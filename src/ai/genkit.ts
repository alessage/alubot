import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// Questo file non è più necessario per il flusso principale, ma lo manteniamo
// per eventuali future integrazioni con Genkit.
export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-2.0-flash',
});
