'use client'
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { CheckCircle, ArrowRight, Wrench, BrainCircuit, Settings, PanelRight, History } from 'lucide-react';
import { Configurator } from "@/components/configurator";
import Image from 'next/image';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';


const advantages = [
  { icon: CheckCircle, title: 'Automazione semplice e veloce', description: 'Soluzioni pronte all’uso per un’integrazione immediata e senza complicazioni.' },
  { icon: CheckCircle, title: 'Maggiore produttività, meno problemi', description: 'Aumenta l’efficienza dei tuoi processi riducendo gli errori e i fermi macchina.' },
  { icon: CheckCircle, title: 'Soluzioni standard flessibili', description: 'Prodotti versatili che si adattano perfettamente alle tue esigenze specifiche.' },
  { icon: CheckCircle, title: 'Supporto e formazione dedicati', description: 'Un team di esperti sempre al tuo fianco per garantirti il massimo risultato.' },
  { icon: CheckCircle, title: 'Assistenza just-in-time', description: 'Interventi rapidi e risolutivi per mantenere la tua produzione sempre attiva.' },
  { icon: CheckCircle, title: 'Vantaggio competitivo immediato', description: 'Tecnologia all’avanguardia per superare la concorrenza e crescere sul mercato.' },
];

const solutions = {
  plugAndPlay: [
    { title: 'Smerigliatura', image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-smerigliatura.jpg', hint: 'grinding robot' },
    { title: 'Saldatura', image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-saldatura.jpg', hint: 'welding robot' },
    { title: 'Avvitatura', image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-avvitatura.jpg', hint: 'screwing robot' },
  ],
  nonPlugAndPlay: [
    { title: 'Asservimento Macchine', image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-asservimento.jpg', hint: 'machine tending' },
    { title: 'Controllo Qualità', image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-controllo-qualita.jpg', hint: 'quality control robot' },
    { title: 'Packaging e Pallettizzazione', image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-packaging.jpg', hint: 'packaging robot' },
    { title: 'Assemblaggio', image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-assemblaggio.jpg', hint: 'assembly robot' },
    { title: 'Incollaggio e Fissaggio', image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-incollaggio.jpg', hint: 'gluing robot' },
    { title: 'Pick & Place', image: 'https://marcog340.sg-host.com/wp-content/uploads/2025/06/soluzioni-pick-place.jpg', hint: 'pick place robot' },
  ],
};

type ChatViewMode = 'modal' | 'sheet';

export default function Home() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [initialMessage, setInitialMessage] = useState<string | null>(null);
  const [chatViewMode, setChatViewMode] = useState<ChatViewMode>('modal');
  const [isPersistenceEnabled, setIsPersistenceEnabled] = useState(false);

  // This key forces a re-mount of the configurator when persistence changes, clearing the state.
  const configuratorKey = isPersistenceEnabled ? 'persistent' : 'volatile';

  const openChat = (message: string | null) => {
    setInitialMessage(message);
    setIsChatOpen(true);
  };

  const handleSolutionClick = (solutionTitle: string) => {
    openChat(`Vorrei maggiori informazioni sulla soluzione: ${solutionTitle}`);
  };
  
  const handleSupportClick = () => {
    openChat('Ho bisogno di assistenza tecnica');
  }
  
  const handleConfiguratorClick = () => {
    openChat(null); // No initial message to trigger the welcome flow
  }

  const handleAdvantageClick = (advantageTitle: string) => {
    openChat(`Potresti darmi più dettagli sul vantaggio "${advantageTitle}"?`);
  };

  const ChatContainer = chatViewMode === 'modal' ? Dialog : Sheet;
  const ChatContent = chatViewMode === 'modal' ? DialogContent : SheetContent;

  const onOpenChange = (isOpen: boolean) => {
    setIsChatOpen(isOpen);
    if (!isOpen) {
      setInitialMessage(null);
    }
  };

  return (
    <main className="bg-white">
      {/* Settings Popover */}
      <div className="fixed bottom-4 right-4 z-50">
          <Popover>
              <PopoverTrigger asChild>
                  <Button size="lg" className="rounded-full shadow-lg">
                      <Settings className="mr-2" />
                      Opzioni
                  </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="end">
                  <div className="grid gap-4">
                      <div className="space-y-2">
                          <h4 className="font-medium leading-none">Impostazioni Assistente</h4>
                          <p className="text-sm text-muted-foreground">
                              Personalizza la tua esperienza con l'assistente.
                          </p>
                      </div>
                      <div className="grid gap-2">
                           <div className="flex items-center justify-between">
                              <Label htmlFor="view-mode-switch" className="flex items-center gap-2">
                                <PanelRight size={16}/> Pannello Laterale
                              </Label>
                              <Switch
                                  id="view-mode-switch"
                                  checked={chatViewMode === 'sheet'}
                                  onCheckedChange={(checked) => setChatViewMode(checked ? 'sheet' : 'modal')}
                              />
                          </div>
                           <div className="flex items-center justify-between">
                               <Label htmlFor="persistence-switch" className="flex items-center gap-2">
                                <History size={16} /> Cronologia Chat
                              </Label>
                              <Switch
                                  id="persistence-switch"
                                  checked={isPersistenceEnabled}
                                  onCheckedChange={setIsPersistenceEnabled}
                              />
                          </div>
                      </div>
                  </div>
              </PopoverContent>
          </Popover>
      </div>

      {/* Hero Section */}
      <section className="text-center py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold font-headline text-gray-800">Le soluzioni Alumotion</h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-600">
            Kit completi di hardware e software già pronti per essere integrati, ma anche soluzioni personalizzate sulle tue specifiche esigenze.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button size="lg" onClick={handleConfiguratorClick}>
              <BrainCircuit className="mr-2" /> Configura la tua Soluzione
            </Button>
            <Button size="lg" variant="outline" onClick={handleSupportClick}>
              <Wrench className="mr-2" /> Richiedi Supporto
            </Button>
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold font-headline text-center text-gray-800 mb-12">I vantaggi delle soluzioni Alumotion</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {advantages.map((advantage, index) => (
              <Card 
                key={index} 
                className="border-2 border-gray-100 shadow-lg rounded-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                onClick={() => handleAdvantageClick(advantage.title)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <advantage.icon className="h-8 w-8 text-primary" />
                    <CardTitle className="font-headline text-lg m-0">{advantage.title}</CardTitle>
                  </div>
                  <p className="mt-4 text-gray-600">{advantage.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Solutions Sections */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <SolutionCategory title="Plug & Play" solutions={solutions.plugAndPlay} onSolutionClick={handleSolutionClick} />
          <div className="mt-20">
            <SolutionCategory title="Non Plug & Play" solutions={solutions.nonPlugAndPlay} onSolutionClick={handleSolutionClick} />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold font-headline text-gray-800">Hai bisogno di una soluzione differente?</h2>
          <p className="mt-4 max-w-xl mx-auto text-lg text-gray-600">
            Scegli il nostro configuratore o parla con un nostro esperto per creare la soluzione su misura per te.
          </p>
          <Button size="lg" className="mt-8" onClick={handleConfiguratorClick}>
            Vai al configuratore <ArrowRight className="ml-2" />
          </Button>
        </div>
      </section>
      
      <ChatContainer open={isChatOpen} onOpenChange={onOpenChange}>
        <ChatContent 
            className={chatViewMode === 'modal' 
                ? 'h-[90vh] max-w-7xl w-full p-0' 
                : 'w-full md:w-3/4 lg:w-2/3 xl:w-1/2 p-0'}
            side="right"
        >
           <DialogTitle className="sr-only">Configuratore Conversazionale Alumotion</DialogTitle>
           <DialogDescription className="sr-only">
             Un pannello per interagire con un assistente chatbot per configurare soluzioni di automazione industriale.
           </DialogDescription>
           <Configurator key={configuratorKey} initialMessage={initialMessage} isPersistenceEnabled={isPersistenceEnabled} />
        </ChatContent>
      </ChatContainer>

    </main>
  );
}


interface SolutionCategoryProps {
  title: string;
  solutions: { title: string; image: string; hint: string }[];
  onSolutionClick: (title: string) => void;
}

function SolutionCategory({ title, solutions, onSolutionClick }: SolutionCategoryProps) {
  return (
    <div>
      <h3 className="text-3xl font-bold font-headline text-gray-800 mb-2">{title}</h3>
      <div className="h-1 w-20 bg-primary mb-8"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {solutions.map((solution) => (
          <Card key={solution.title} className="group overflow-hidden rounded-xl shadow-lg border-2 border-transparent hover:border-primary hover:shadow-2xl transition-all duration-300 cursor-pointer" onClick={() => onSolutionClick(solution.title)}>
            <CardContent className="p-0">
              <div className="relative h-56">
                <Image src={solution.image} alt={solution.title} fill objectFit="cover" className="group-hover:scale-105 transition-transform duration-300" data-ai-hint={solution.hint}/>
              </div>
              <div className="p-6 bg-white">
                <h4 className="font-headline text-xl font-semibold text-gray-800">{solution.title}</h4>
                <div className="flex items-center text-primary mt-4 font-semibold">
                  <span>Scopri di più</span>
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
