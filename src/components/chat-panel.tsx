'use client';
import 'regenerator-runtime/runtime';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SendHorizonal, Mic, MicOff } from 'lucide-react';
import type { Message, DisplayContentOutput } from '@/lib/types';
import { ChatMessage } from './chat-message';
import { AlumotionLogo } from './logo';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

interface ChatPanelProps {
  messages: Message[];
  onSendMessage: (text: string, isHidden?: boolean) => void;
  isBotTyping: boolean;
  displayContent: DisplayContentOutput; // Pass displayContent down
}

export function ChatPanel({ messages, onSendMessage, isBotTyping, displayContent }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();
  
  // Update input based on speech recognition transcript
  useEffect(() => {
    if (listening) {
      setInput(transcript);
    }
  }, [transcript, listening]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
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
    <div className="flex flex-col h-full bg-secondary/30">
      <header className="p-4 border-b border-border bg-card flex items-center justify-between shadow-sm flex-shrink-0">
        <AlumotionLogo className="h-8 w-auto"/>
        <h2 className="text-lg font-headline font-semibold text-right text-muted-foreground">Assistente Smart</h2>
      </header>
      
      <div className="flex-1 min-h-0 overflow-y-auto" ref={messagesContainerRef}>
          <div className="p-4 space-y-6">
            {messages.map((msg) => (
                !msg.isHidden && <ChatMessage 
                  key={msg.id} 
                  message={msg} 
                  onButtonClick={handleButtonClick} 
                  isBotTyping={isBotTyping}
                  displayContent={displayContent} // Pass it down
                />
            ))}
            {isBotTyping && <ChatMessage message={{ id: 'typing', sender: 'bot', isLoading: true }} onButtonClick={() => {}} isBotTyping={isBotTyping} />}
          </div>
      </div>

      <div className="p-4 border-t border-border bg-card flex-shrink-0">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Chiedi sulle nostre soluzioni..."
            className="flex-1"
            disabled={isBotTyping}
            aria-label="Chat input"
          />
          {browserSupportsSpeechRecognition && (
            <Button type="button" size="icon" variant={listening ? "destructive" : "outline"} onClick={toggleListening} aria-label={listening ? "Disattiva microfono" : "Attiva microfono"}>
              {listening ? <MicOff /> : <Mic />}
            </Button>
          )}
          <Button type="submit" size="icon" aria-label="Invia messaggio" disabled={isBotTyping || !input.trim()}>
            <SendHorizonal />
          </Button>
        </form>
      </div>
    </div>
  );
}
