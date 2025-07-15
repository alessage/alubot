// src/components/contextual-content-panel.tsx

'use client';

import { Card, CardContent } from "@/components/ui/card";

interface ContextualContentPanelProps {
  content: string;
}

export function ContextualContentPanel({ content }: ContextualContentPanelProps) {
  if (!content) {
    return null;
  }
  
  return (
    <div className="p-4 bg-background animate-fade-in">
        <Card className="shadow-none border-border/50">
            <CardContent className="p-4">
               <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: content }} />
            </CardContent>
        </Card>
    </div>
  )
}
