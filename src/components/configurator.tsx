'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ChatPanel } from '@/components/chat-panel';
import { ConfigurationPanel } from '@/components/configuration-panel';
import type { Message, Slide, DisplayContentOutput } from '@/lib/types';
import { getResponse } from '@/app/actions';

const genId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const ALL_SOLUTIONS: Slide[] = [
  { image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-robotica.jpg', title: 'Robotica e Movimentazione', description: 'Soluzioni avanzate per la movimentazione e l\'assemblaggio dei materiali.', hint: 'robotics handling' },
  { image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-movimentazione-lineare.jpg', title: 'Sistemi di Movimentazione Lineare', description: 'Precisione e velocità con i nostri attuatori e guide lineari.', hint: 'linear motion' },
  { image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-sistemi-trasporto.jpg', title: 'Sistemi di Trasporto', description: 'Trasporto flessibile ed efficiente per qualsiasi linea di produzione.', hint: 'conveyor systems' },
  { image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-protezioni.jpg', title: 'Protezioni per Macchinari', description: 'Soluzioni di sicurezza per proteggere il personale e le attrezzature.', hint: 'machine guarding' },
];

const DEFAULT_CONTENT: DisplayContentOutput = {
    contentType: 'text',
    chatResponse: 'Benvenuto! Come posso aiutarti oggi?',
};

interface ConfiguratorProps {
  initialMessage?: string;
}

export function Configurator({ initialMessage }: ConfiguratorProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string>(genId());
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [dynamicContent, setDynamicContent] = useState<DisplayContentOutput>(DEFAULT_CONTENT);
  const [initialInput, setInitialInput] = useState<string | undefined>(initialMessage);
  const hasStartedConversation = useRef(false);

  const startConversation = useCallback(async () => {
    // Se c'è un messaggio iniziale, lo impostiamo nell'input e lasciamo che l'utente lo invii.
    if (initialMessage) {
      setInitialInput(initialMessage);
      // Non inviare nulla automaticamente, basta preparare l'input.
      return;
    }

    // Se non c'è un messaggio iniziale, avvia la conversazione con il benvenuto di Voiceflow.
    setIsBotTyping(true);
    try {
      const { content, botResponseText, buttons } = await getResponse(sessionId, 'start_conversation');
      
      const welcomeMessage: Message = {
        id: genId(),
        sender: 'bot',
        text: botResponseText,
        buttons: buttons,
        shouldCaptureLead: content.shouldCaptureLead,
      };
      
      setMessages([welcomeMessage]);
      setDynamicContent(content);
    } catch (error) {
      console.error("Impossibile avviare la conversazione:", error);
      setMessages([{
        id: genId(),
        sender: 'bot',
        text: 'Spiacenti, non è stato possibile connettersi al server. Si prega di aggiornare la pagina.'
      }]);
    }
    
    setIsBotTyping(false);
  }, [initialMessage, sessionId]);

  useEffect(() => {
    if (!hasStartedConversation.current) {
        startConversation();
        hasStartedConversation.current = true;
    }
  }, [startConversation]);

  const handleSendMessage = async (text: string, isHidden: boolean = false) => {
    if (!text.trim() || isBotTyping) return;

    if (initialInput) {
      setInitialInput(undefined);
    }
    
    const userMessage: Message = { id: genId(), sender: 'user', text, isHidden };
    setMessages(prev => [...prev, userMessage]);
    setIsBotTyping(true);

    try {
      const { content, botResponseText, buttons } = await getResponse(sessionId, text);
      
      const botMessage: Message = {
        id: genId(),
        sender: 'bot',
        text: botResponseText,
        buttons: buttons,
        shouldCaptureLead: content.shouldCaptureLead,
      };
      setMessages(prev => [...prev, botMessage]);
      setDynamicContent(content);
    } catch (error) {
      console.error("Impossibile ottenere una risposta:", error);
      const errorMessage: Message = {
        id: genId(),
        sender: 'bot',
        text: 'Spiacenti, ho riscontrato un errore. Riprova.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsBotTyping(false);
    }
  };
  
  return (
    <div className="flex h-full w-full flex-col md:flex-row min-h-0 min-w-0">
      <div className="h-full w-full md:w-1/2 bg-background min-h-0 min-w-0">
        <ConfigurationPanel content={dynamicContent} slides={ALL_SOLUTIONS} />
      </div>
      <div className="h-full w-full md:w-1/2 bg-secondary/30 md:border-l border-border min-h-0 min-w-0">
        <ChatPanel
          messages={messages}
          onSendMessage={handleSendMessage}
          isBotTyping={isBotTyping}
          initialInput={initialInput}
        />
      </div>
    </div>
  );
}
