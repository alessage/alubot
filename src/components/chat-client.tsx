'use client';
import 'regenerator-runtime/runtime';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SendHorizonal, Mic, MicOff } from 'lucide-react';
import type { Message } from '@/lib/types';
import { ChatMessage } from './chat-message';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

interface ChatClientProps {
  messages: Message[];
  onSendMessage: (text: string, isHidden?: boolean) => void;
  isBotTyping: boolean;
  initialInput?: string;
}

export function ChatClient({ messages, onSendMessage, isBotTyping, initialInput }: ChatClientProps) {
  const [input, setInput] = useState(initialInput || '');
  const scrollViewportRef = useRef<HTMLDivElement>(null);
  //dddd

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    setInput(transcript);
  }, [transcript]);

  useEffect(() => {
    if (scrollViewportRef.current) {
      scrollViewportRef.current.scrollTo({ top: scrollViewportRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isBotTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
      resetTranscript();
    }
  };
  
  const handleButtonClick = (payload: string) => {
    onSendMessage(payload, true);
  };

  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true, language: 'it-IT' });
    }
  };

  return (
    <div className="flex-1 min-h-0">
      <ScrollArea className="h-full" viewportRef={scrollViewportRef}>
          <div className="p-4 space-y-6">
          {messages.map((msg) => (
              !msg.isHidden && <ChatMessage key={msg.id} message={msg} onButtonClick={handleButtonClick} isBotTyping={isBotTyping} />
          ))}
          {isBotTyping && <ChatMessage message={{ id: 'typing', sender: 'bot', isLoading: true }} onButtonClick={() => {}} isBotTyping={isBotTyping} />}
          </div>
      </ScrollArea>
    </div>
  );
}
