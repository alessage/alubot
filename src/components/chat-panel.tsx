'use client';

import dynamic from 'next/dynamic';
import type { Message } from '@/lib/types';

const ChatClient = dynamic(() => import('./chat-client').then(mod => mod.ChatClient), {
  ssr: false,
  loading: () => <ChatSkeleton />,
});

interface ChatPanelProps {
  messages: Message[];
  onSendMessage: (text: string, isHidden?: boolean) => void;
  isBotTyping: boolean;
  initialInput?: string;
}

function ChatSkeleton() {
    return (
        <div className="flex flex-col h-full bg-secondary/30">
            <header className="p-4 border-b border-border bg-card flex items-center justify-between shadow-sm">
                <div className="h-8 w-36 bg-muted rounded"></div>
                <div className="h-6 w-24 bg-muted rounded"></div>
            </header>
            <div className="flex-1 p-4 space-y-6">
                <div className="flex items-end gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted"></div>
                    <div className="h-10 w-48 bg-card rounded-lg"></div>
                </div>
            </div>
            <div className="p-4 border-t border-border bg-card">
                <div className="flex gap-2">
                    <div className="h-10 flex-1 bg-muted rounded-md"></div>
                    <div className="h-10 w-10 bg-muted rounded-md"></div>
                    <div className="h-10 w-10 bg-muted rounded-md"></div>
                </div>
            </div>
        </div>
    );
}

export function ChatPanel(props: ChatPanelProps) {
  return <ChatClient {...props} />;
}
