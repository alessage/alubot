'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings } from "lucide-react";

interface ConfigurationSummaryProps {
    configuration?: Record<string, string>;
}

export function ConfigurationSummary({ configuration }: ConfigurationSummaryProps) {
    if (!configuration || Object.keys(configuration).length === 0) {
        return null;
    }

    return (
        <div className="flex-shrink-0 animate-fade-in">
            <Card className="shadow-lg rounded-2xl border-border/50 bg-card">
                <CardHeader className="p-4 pb-2">
                    <CardTitle className="font-headline text-base flex items-center gap-2">
                        <Settings size={18} className="text-primary"/>
                        Riepilogo Configurazione
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                        {Object.entries(configuration).map(([key, value]) => (
                            <div key={key}>
                                <span className="font-semibold text-muted-foreground capitalize">{key}: </span>
                                <span className="text-foreground">{value}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
