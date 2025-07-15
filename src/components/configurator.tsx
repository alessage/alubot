'use client';

import { useState, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { ChatPanel } from '@/components/chat-panel';
import type { Message } from '@/lib/types';
import { getResponse } from '@/app/actions';
import { Card } from './ui/card';

const genId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

export const Configurator = forwardRef((props, ref) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string>('');
  const [isBotTyping, setIsBotTyping] = useState(true);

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
    } catch (error) {
      console.error("Failed to start conversation:", error);
      setMessages([{
        id: genId(),
        sender: 'bot',
        text: 'Sorry, I couldn\'t connect to the server. Please refresh the page.'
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
    } catch (error) {
      console.error("Failed to get response:", error);
      const errorMessage: Message = {
        id: genId(),
        sender: 'bot',
        text: 'Sorry, I encountered an error. Please try again.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsBotTyping(false);
    }
  };

  useImperativeHandle(ref, () => ({
    handleSendMessage,
  }));

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-2xl rounded-2xl overflow-hidden">
      <div className="h-[70vh] flex flex-col">
        <ChatPanel
          messages={messages}
          onSendMessage={handleSendMessage}
          isBotTyping={isBotTyping}
        />
      </div>
    </Card>
  );
});

Configurator.displayName = "Configurator";
