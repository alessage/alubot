'use client';

import { useState, useEffect, useCallback } from 'react';
import { ConfigurationPanel } from '@/components/configuration-panel';
import { ChatPanel } from '@/components/chat-panel';
import type { Message, Slide } from '@/lib/types';
import type { DisplayContentOutput } from "@/ai/flows/dynamic-content-display";
import { getResponse } from '@/app/actions';

const genId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const ALL_SLIDES: Slide[] = [
  { image: 'https://placehold.co/1200x800.png', title: 'Welcome to Alumotion', description: 'Your partner in industrial automation.', hint: 'automation solution' },
  { image: 'https://placehold.co/1200x800.png', title: 'Robotics & Handling', description: 'Advanced solutions for material handling and assembly.', hint: 'robotics handling' },
  { image: 'https://placehold.co/1200x800.png', title: 'Linear Motion Systems', description: 'Precision and speed with our linear actuators and guides.', hint: 'linear motion' },
  { image: 'https://placehold.co/1200x800.png', title: 'Conveyor Systems', description: 'Flexible and efficient transport for any production line.', hint: 'conveyor systems' },
  { image: 'https://placehold.co/1200x800.png', title: 'Machine Guarding', description: 'Safety solutions to protect your personnel and equipment.', hint: 'machine guarding' },
  { image: 'https://placehold.co/1200x800.png', title: 'Let\'s Talk About Your Project', description: 'Provide us with some details to get a tailored quote.', hint: 'project quote' },
];

export function Configurator() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string>('');
  const [currentContent, setCurrentContent] = useState<DisplayContentOutput>({
    contentType: 'slide',
    slideNumber: 0,
  });
  const [isBotTyping, setIsBotTyping] = useState(true);

  const startConversation = useCallback(async () => {
    const newSessionId = genId();
    setSessionId(newSessionId);
    
    try {
      const { content, botResponseText } = await getResponse(newSessionId, 'start_conversation');
      setMessages([
        {
          id: genId(),
          sender: 'bot',
          text: botResponseText,
          content: content,
        },
      ]);
      setCurrentContent(content);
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

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isBotTyping) return;

    const userMessage: Message = { id: genId(), sender: 'user', text };
    setMessages(prev => [...prev, userMessage]);
    setIsBotTyping(true);

    try {
      const { sessionId: newSessionId, content, botResponseText } = await getResponse(sessionId, text);
      setSessionId(newSessionId);
      const botMessage: Message = {
        id: genId(),
        sender: 'bot',
        text: botResponseText,
        content: content,
      };
      setMessages(prev => [...prev, botMessage]);
      setCurrentContent(content);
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 h-dvh w-full bg-background text-foreground font-body">
      <div className="lg:col-span-3 h-full p-4 md:p-6 lg:p-8 hidden md:block">
        <ConfigurationPanel content={currentContent} slides={ALL_SLIDES} />
      </div>
      <div className="md:col-span-1 lg:col-span-2 h-full border-l border-border flex flex-col">
        <ChatPanel
          messages={messages}
          onSendMessage={handleSendMessage}
          isBotTyping={isBotTyping}
        />
      </div>
    </div>
  );
}
