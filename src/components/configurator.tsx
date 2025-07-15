'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChatPanel } from '@/components/chat-panel';
import { ConfigurationPanel } from '@/components/configuration-panel';
import type { Message, Slide } from '@/lib/types';
import { getResponse } from '@/app/actions';
import { Card } from './ui/card';
import type { DisplayContentOutput } from '@/ai/flows/dynamic-content-display';

const genId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const ALL_SOLUTIONS: Slide[] = [
  { image: 'https://placehold.co/600x400.png', title: 'Robotica e Movimentazione', description: 'Soluzioni avanzate per la movimentazione e l\'assemblaggio dei materiali.', hint: 'robotics handling' },
  { image: 'https://placehold.co/600x400.png', title: 'Sistemi di Movimentazione Lineare', description: 'Precisione e velocità con i nostri attuatori e guide lineari.', hint: 'linear motion' },
  { image: 'https://placehold.co/600x400.png', title: 'Sistemi di Trasporto', description: 'Trasporto flessibile ed efficiente per qualsiasi linea di produzione.', hint: 'conveyor systems' },
  { image: 'https://placehold.co/600x400.png', title: 'Protezioni per Macchinari', description: 'Soluzioni di sicurezza per proteggere il personale e le attrezzature.', hint: 'machine guarding' },
];

export function Configurator() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string>('');
  const [isBotTyping, setIsBotTyping] = useState(true);
  const [dynamicContent, setDynamicContent] = useState<DisplayContentOutput>({ contentType: 'slide', slideNumber: 0 });

  const startConversation = useCallback(async () => {
    const newSessionId = genId();
    setSessionId(newSessionId);
    
    try {
      const { content, botResponseText, buttons } = await getResponse(newSessionId, 'start_conversation');
      setMessages([
        {
          id: genId(),
          sender: 'bot',
          text: botResponseText,
          content: content,
          buttons: buttons,
        },
      ]);
      setDynamicContent(content);
    } catch (error) {
      console.error("Impossibile avviare la conversazione:", error);
      setMessages([{
        id: genId(),
        sender: 'bot',
        text: 'Spiacenti, non è stato possibile connettersi al server. Si prega di aggiornare la pagina.'
      }]);
    } finally {
      setIsBotTyping(false);
    }
  }, []);

  useEffect(() => {
    startConversation();
  }, [startConversation]);

  const handleSendMessage = async (text: string, isHidden: boolean = false) => {
    if (!text.trim() || isBotTyping) return;

    const userMessage: Message = { id: genId(), sender: 'user', text, isHidden };
    setMessages(prev => [...prev, userMessage]);
    setIsBotTyping(true);

    try {
      const { sessionId: newSessionId, content, botResponseText, buttons } = await getResponse(sessionId, text);
      setSessionId(newSessionId);
      const botMessage: Message = {
        id: genId(),
        sender: 'bot',
        text: botResponseText,
        content: content,
        buttons: buttons,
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
    <Card className="w-full max-w-6xl mx-auto shadow-2xl rounded-2xl overflow-hidden">
      <div className="h-[80vh] grid md:grid-cols-2">
        <div className="h-full md:col-span-1">
          <ConfigurationPanel content={dynamicContent} slides={ALL_SOLUTIONS} />
        </div>
        <div className="h-full md:col-span-1 bg-secondary/30 md:border-l border-border">
          <ChatPanel
            messages={messages}
            onSendMessage={handleSendMessage}
            isBotTyping={isBotTyping}
          />
        </div>
      </div>
    </Card>
  );
}
