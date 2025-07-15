'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChatPanel } from '@/components/chat-panel';
import { ConfigurationPanel } from '@/components/configuration-panel';
import type { Message, Slide, DisplayContentOutput } from '@/lib/types';
import { getResponse } from '@/app/actions';
import { usePersistentChat } from '@/hooks/use-persistent-chat';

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

const genId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

interface ConfiguratorProps {
  initialMessage?: string | null;
  isPersistenceEnabled: boolean;
}

export function Configurator({ initialMessage, isPersistenceEnabled }: ConfiguratorProps) {
  const { messages, sessionId, setMessages } = usePersistentChat(isPersistenceEnabled);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [dynamicContent, setDynamicContent] = useState<DisplayContentOutput>(DEFAULT_CONTENT);

  const handleSendMessage = useCallback(async (text: string, isHidden: boolean = false) => {
    if (!text.trim()) return;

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
  }, [sessionId, setMessages]);


  useEffect(() => {
    // This effect runs when the component mounts or when initialMessage changes.
    const startConversation = () => {
        // Case 1: An initial message is provided (e.g., user clicked a solution)
        if (initialMessage) {
            handleSendMessage(initialMessage, true);
        } 
        // Case 2: No initial message and the chat is empty, so get the welcome message.
        else if (messages.length === 0) {
            handleSendMessage('start_conversation', true);
        }
    };
    
    startConversation();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMessage]);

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
        />
      </div>
    </div>
  );
}
