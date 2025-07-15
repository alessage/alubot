import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Message } from "@/lib/types";
import { Bot, User, PlayCircle, PauseCircle } from "lucide-react";
import { LeadCaptureForm } from "./lead-capture-form";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";

interface ChatMessageProps {
  message: Message;
  onButtonClick: (payload: string) => void;
  isBotTyping: boolean;
}

export function ChatMessage({ message, onButtonClick, isBotTyping }: ChatMessageProps) {
  const isBot = message.sender === 'bot';
  const [isPlaying, setIsPlaying] = useState(false);
  const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    // Create a text-only version of the message for speech synthesis
    const textToSpeak = message.text || (message.content?.contentType === 'html' && message.content.contentText ? new DOMParser().parseFromString(message.content.contentText, "text/html").body.textContent : '');
    
    if (isBot && textToSpeak) {
      const newUtterance = new SpeechSynthesisUtterance(textToSpeak);
      newUtterance.lang = 'it-IT';
      newUtterance.onend = () => setIsPlaying(false);
      setUtterance(newUtterance);
    }

    return () => {
      if (utterance) {
        speechSynthesis.cancel();
      }
    };
  }, [message.text, message.content, isBot]);

  const handlePlayPause = () => {
    if (!utterance) return;

    if (isPlaying) {
      speechSynthesis.pause();
      setIsPlaying(false);
    } else {
      speechSynthesis.cancel(); // Stop any other speech
      speechSynthesis.speak(utterance);
      setIsPlaying(true);
    }
  };


  if (message.isLoading) {
    return (
      <div className="flex items-end gap-3 animate-fade-in">
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-primary text-primary-foreground"><Bot size={20}/></AvatarFallback>
        </Avatar>
        <div className="p-3 rounded-lg bg-card shadow-sm">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
            <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
            <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" />
          </div>
        </div>
      </div>
    );
  }
  
  const hasTextContent = message.text || (message.content?.contentType === 'html' && message.content.contentText);

  return (
    <div className={cn("flex items-end gap-3 animate-fade-in", isBot ? "justify-start" : "justify-end flex-row-reverse")}>
      <Avatar className="h-8 w-8 shrink-0">
          <AvatarFallback className={cn(isBot ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground")}>
            {isBot ? <Bot size={20} /> : <User size={20} />}
          </AvatarFallback>
      </Avatar>
      <div className={cn(
        "max-w-md space-y-2 rounded-lg p-3 shadow-sm flex items-start gap-2",
        isBot ? "bg-card text-card-foreground" : "bg-primary text-primary-foreground"
      )}>
        <div className="flex-1 space-y-4">
          {message.text && message.content?.contentType !== 'html' && <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>}
          
          {isBot && message.content?.contentType === 'html' && message.content.contentText && (
             <div className="prose prose-sm max-w-none text-card-foreground" dangerouslySetInnerHTML={{ __html: message.content.contentText }} />
          )}

          {isBot && message.buttons && message.buttons.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {message.buttons.map((button, index) => (
                <Button 
                  key={index} 
                  variant="default"
                  size="sm"
                  onClick={() => onButtonClick(button.payload)}
                  disabled={isBotTyping}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {button.text}
                </Button>
              ))}
            </div>
          )}

          {isBot && message.content?.shouldCaptureLead && (
            <Card className="mt-4 bg-background">
              <CardHeader className="p-4">
                <CardTitle className="font-headline text-base">Contattaci per un preventivo</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <LeadCaptureForm />
              </CardContent>
            </Card>
          )}
        </div>
        {isBot && hasTextContent && (
          <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={handlePlayPause}>
            {isPlaying ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
          </Button>
        )}
      </div>
    </div>
  );
}
