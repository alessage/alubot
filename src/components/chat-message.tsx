import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Message } from "@/lib/types";
import { Bot, User } from "lucide-react";
import { LeadCaptureForm } from "./lead-capture-form";
import { Button } from "./ui/button";

interface ChatMessageProps {
  message: Message;
  onButtonClick: (payload: string) => void;
  isBotTyping: boolean;
}

export function ChatMessage({ message, onButtonClick, isBotTyping }: ChatMessageProps) {
  const isBot = message.sender === 'bot';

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

  return (
    <div className={cn("flex items-end gap-3 animate-fade-in", isBot ? "justify-start" : "justify-end flex-row-reverse")}>
      <Avatar className="h-8 w-8 shrink-0">
          <AvatarFallback className={cn(isBot ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground")}>
            {isBot ? <Bot size={20} /> : <User size={20} />}
          </AvatarFallback>
      </Avatar>
      <div className={cn(
        "max-w-md space-y-2 rounded-lg p-3 shadow-sm",
        isBot ? "bg-card text-card-foreground" : "bg-primary text-primary-foreground"
      )}>
        {message.text && <p className="text-sm leading-relaxed">{message.text}</p>}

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
              <CardTitle className="font-headline text-base">Contattaci</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <LeadCaptureForm />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
