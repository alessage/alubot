export type ChoiceButton = {
  text: string;
  payload: string;
}

export type Message = {
  id: string;
  sender: 'user' | 'bot';
  text?: string;
  isLoading?: boolean;
  buttons?: ChoiceButton[];
  isHidden?: boolean;
  shouldCaptureLead?: boolean;
  source?: 'genkit' | 'voiceflow';
};

export type Slide = {
  image: string;
  title: string;
  description: string;
  hint: string;
};

// Questo tipo ora definisce l'output che il frontend si aspetta.
// Viene costruito direttamente nella Server Action.
export type DisplayContentOutput = {
  contentType: 'text' | 'image' | 'video' | 'slide' | 'html';
  contentUrl?: string;
  contentText?: string;
  slideNumber?: number;
  shouldCaptureLead?: boolean;
  chatResponse: string; // La risposta testuale da mostrare nella chat
  mainPageContent?: string; // Contenuto opzionale per la pagina principale (Agent Mode)
  contextualContent?: string; // Nuovo: Contenuto HTML per il pannello contestuale inferiore
  configuration?: Record<string, string>; // Riepilogo della configurazione corrente
};
