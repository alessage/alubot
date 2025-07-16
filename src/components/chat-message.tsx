import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Message, DisplayContentOutput } from "@/lib/types";
import { Bot, User, PlayCircle, PauseCircle } from "lucide-react";
import { LeadCaptureForm } from "./lead-capture-form";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";

interface ChatMessageProps {
  message: Message;
  onButtonClick: (payload: string) => void;
  isBotTyping: boolean;
  displayContent?: DisplayContentOutput; // Pass entire displayContent for context
}

export function ChatMessage({ message, onButtonClick, isBotTyping, displayContent }: ChatMessageProps) {
  const isBot = message.sender === 'bot';
  const [isPlaying, setIsPlaying] = useState(false);
  const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const textToSpeak = message.text;
    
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message.text, isBot]);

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
  
  const hasTextContent = !!message.text;

  return (
    <div className={cn("flex items-end gap-3 animate-fade-in", isBot ? "justify-start" : "justify-end flex-row-reverse")}>
      <Avatar className="h-8 w-8 shrink-0">
          <AvatarFallback className={cn(isBot ? "bg-primary text-primary-foreground" : "bg-primary text-primary-foreground")}>
            {isBot ? <Bot size={20} /> : <User size={20} />}
          </AvatarFallback>
      </Avatar>
      <div className={cn(
        "max-w-md space-y-2 rounded-lg p-3 shadow-sm",
        isBot ? "bg-card text-card-foreground" : "bg-[#FEF2F3] text-foreground"
      )}>
        <div className="flex items-start gap-2">
          <div className="flex-1 space-y-2">
            {message.text && (
               <div className={cn(
                  "prose prose-sm prose-p:my-0 prose-ul:my-0 prose-li:my-0 max-w-none text-current",
                   isBot ? "prose-strong:text-card-foreground" : "prose-strong:text-foreground"
                )}>
                  <ReactMarkdown>{message.text}</ReactMarkdown>
               </div>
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
                    className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full"
                  >
                    {button.text}
                  </Button>
                ))}
              </div>
            )}

            {isBot && message.shouldCaptureLead && (
              <Card className="mt-4 bg-background">
                <CardHeader className="p-4">
                  <CardTitle className="font-headline text-base">Contattaci per un preventivo</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                   <LeadCaptureForm configuration={displayContent?.configuration} />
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
        {isBot && message.source && (
          <div className="text-right text-xs text-muted-foreground/50 pt-1">
            <span className="capitalize">{message.source}</span>
          </div>
        )}
      </div>
    </div>
  );
}
