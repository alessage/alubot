"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { submitLead } from "@/app/actions";
import { useState } from "react";
import { Loader2 } from "lucide-react";

const leadSchema = z.object({
  name: z.string().min(2, "Il nome deve contenere almeno 2 caratteri."),
  email: z.string().email("Inserisci un'email valida."),
  company: z.string().optional(),
  configuration: z.record(z.string()).optional(),
});

interface LeadCaptureFormProps {
  configuration?: Record<string, string>;
}

export function LeadCaptureForm({ configuration }: LeadCaptureFormProps) {
  const { toast } = useToast();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const form = useForm<z.infer<typeof leadSchema>>({
    resolver: zodResolver(leadSchema),
    defaultValues: { 
      name: "", 
      email: "", 
      company: "",
      configuration: configuration || {} 
    },
  });

  async function onSubmit(values: z.infer<typeof leadSchema>) {
    setIsSubmitting(true);
    const result = await submitLead(values);
    setIsSubmitting(false);

    if (result.success) {
      toast({
        title: "Informazioni Inviate!",
        description: "Grazie! Il nostro team ti risponderà al più presto.",
      });
      setIsSubmitted(true);
    } else {
      toast({
        variant: "destructive",
        title: "Invio Fallito",
        description: "C'è stato un errore. Controlla i tuoi dati e riprova.",
      });
    }
  }
  
  if (isSubmitted) {
    return (
      <div className="text-center p-4 rounded-md bg-green-50 text-green-700 border border-green-200">
        <h3 className="font-semibold text-sm">Grazie!</h3>
        <p className="text-xs">Abbiamo ricevuto le tue informazioni e ti contatteremo presto.</p>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs">Nome e Cognome</FormLabel>
              <FormControl><Input placeholder="Mario Rossi" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs">Email Aziendale</FormLabel>
              <FormControl><Input placeholder="mario.rossi@example.com" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="company"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs">Azienda (Opzionale)</FormLabel>
              <FormControl><Input placeholder="Acme S.p.A." {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full rounded-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Invia Richiesta
        </Button>
      </form>
    </Form>
  );
}
