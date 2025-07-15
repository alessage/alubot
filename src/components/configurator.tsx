'use client';

import { useState, useEffect, useCallback } from 'react';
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
  const [sessionId, setSessionId] = useState<string>('');
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [dynamicContent, setDynamicContent] = useState<DisplayContentOutput>(DEFAULT_CONTENT);
  const [initialInput, setInitialInput] = useState<string | undefined>(initialMessage);

  const startConversation = useCallback(async () => {
    setIsBotTyping(true);
    const newSessionId = genId();
    setSessionId(newSessionId);

    // If there is an initial message, don't show a welcome message.
    // The input will be pre-filled and the user will start the conversation.
    if (initialMessage) {
        setIsBotTyping(false);
        return;
    }

    // If the user hasn't clicked a button, get the welcome message.
    try {
      const { content, botResponseText, buttons } = await getResponse(newSessionId, 'start_conversation');
      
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
  }, [initialMessage]);

  useEffect(() => {
    startConversation();
  }, [startConversation]);

  const handleSendMessage = async (text: string, isHidden: boolean = false) => {
    if (!text.trim() || isBotTyping) return;

    // Clear the pre-filled input after it's sent
    if (initialInput && text === initialInput) {
      setInitialInput(undefined);
    }

    const userMessage: Message = { id: genId(), sender: 'user', text, isHidden };
    setMessages(prev => [...prev, userMessage]);
    setIsBotTyping(true);

    try {
      // Use existing session ID, or start a new one if it doesn't exist.
      const currentSessionId = sessionId || genId();
      if (!sessionId) {
        setSessionId(currentSessionId);
      }
      
      const { content, botResponseText, buttons } = await getResponse(currentSessionId, text);
      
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
      <div className="h-full w-full grid md:grid-cols-2">
        <div className="h-full md:col-span-1 bg-background">
          <ConfigurationPanel content={dynamicContent} slides={ALL_SOLUTIONS} />
        </div>
        <div className="h-full md:col-span-1 bg-secondary/30 md:border-l border-border">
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
