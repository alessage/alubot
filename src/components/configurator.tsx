'use client';

import { ChatPanel } from '@/components/chat-panel';
import { ConfigurationPanel } from '@/components/configuration-panel';
import type { Message, Slide, DisplayContentOutput } from '@/lib/types';

const ALL_SOLUTIONS: Slide[] = [
  { image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-robotica.jpg', title: 'Robotica e Movimentazione', description: 'Soluzioni avanzate per la movimentazione e l\'assemblaggio dei materiali.', hint: 'robotics handling' },
  { image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-movimentazione-lineare.jpg', title: 'Sistemi di Movimentazione Lineare', description: 'Precisione e velocità con i nostri attuatori e guide lineari.', hint: 'linear motion' },
  { image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-sistemi-trasporto.jpg', title: 'Sistemi di Trasporto', description: 'Trasporto flessibile ed efficiente per qualsiasi linea di produzione.', hint: 'conveyor systems' },
  { image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-protezioni.jpg', title: 'Protezioni per Macchinari', description: 'Soluzioni di sicurezza per proteggere il personale e le attrezzature.', hint: 'machine guarding' },
];

interface ConfiguratorProps {
  messages: Message[];
  onSendMessage: (text: string, isHidden?: boolean) => void;
  isBotTyping: boolean;
  displayContent: DisplayContentOutput;
}

export function Configurator({ 
  messages, 
  onSendMessage, 
  isBotTyping, 
  displayContent 
}: ConfiguratorProps) {
  
  return (
    <div className="flex h-full w-full flex-col md:flex-row min-h-0 min-w-0">
      <div className="h-full w-full md:w-1/2 bg-background min-h-0 min-w-0">
        <ConfigurationPanel content={displayContent} slides={ALL_SOLUTIONS} />
      </div>
      <div className="h-full w-full md:w-1/2 bg-secondary/30 md:border-l border-border min-h-0 min-w-0">
        <ChatPanel
          messages={messages}
          onSendMessage={onSendMessage}
          isBotTyping={isBotTyping}
        />
      </div>
    </div>
  );
}
