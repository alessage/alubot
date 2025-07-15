'use client'
import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { CheckCircle, ArrowRight, Wrench, BrainCircuit, Settings, PanelRight, History, Bot, Trash2 } from 'lucide-react';
import { Configurator } from "@/components/configurator";
import Image from 'next/image';
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { getResponse } from '@/app/actions';
import type { Message, DisplayContentOutput } from '@/lib/types';
import { usePersistentChat } from '@/hooks/use-persistent-chat';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';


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
    { title: 'Smerigliatura', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-smerigliatura.jpg', hint: 'grinding robot' },
    { title: 'Saldatura', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-saldatura.jpg', hint: 'welding robot' },
    { title: 'Avvitatura', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-avvitatura.jpg', hint: 'screwing robot' },
  ],
  nonPlugAndPlay: [
    { title: 'Asservimento Macchine', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-asservimento.jpg', hint: 'machine tending' },
    { title: 'Controllo Qualità', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-controllo-qualita.jpg', hint: 'quality control robot' },
    { title: 'Packaging e Pallettizzazione', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-packaging.jpg', hint: 'packaging robot' },
    { title: 'Assemblaggio', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-assemblaggio.jpg', hint: 'assembly robot' },
    { title: 'Incollaggio e Fissaggio', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-incollaggio.jpg', hint: 'gluing robot' },
    { title: 'Pick & Place', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-pick-place.jpg', hint: 'pick place robot' },
  ],
  other: [
      { title: 'Sistemi di visione', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-sistemi-visione.jpg', hint: 'vision systems' },
      { title: 'Marcatura laser', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-marcatura-laser.jpg', hint: 'laser marking' },
      { title: 'Isole robotizzate personalizzate', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-isole-robotizzate.jpg', hint: 'robotic cells' },
      { title: 'Software', image: 'https://marcog340.sg-host.com/wp-content/uploads/2024/06/soluzioni-software.jpg', hint: 'industrial software' },
  ]
};

const DEFAULT_CONTENT: DisplayContentOutput = {
    contentType: 'text',
    chatResponse: 'Benvenuto! Come posso aiutarti oggi?',
};

const genId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

type ChatViewMode = 'modal' | 'sheet';
type SheetWidth = 'w-1/3' | 'w-1/2' | 'w-3/4';
type ModalWidth = 'w-[85%]' | 'w-[90%]' | 'w-full';

export default function Home() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [initialMessage, setInitialMessage] = useState<string | null>(null);
  
  // State for user-selectable options
  const [chatViewMode, setChatViewMode] = useState<ChatViewMode>('modal');
  const [isPersistenceEnabled, setIsPersistenceEnabled] = useState(true);
  const [isAgentModeEnabled, setIsAgentModeEnabled] = useState(true);
  const [sheetWidth, setSheetWidth] = useState<SheetWidth>('w-1/2');
  const [modalWidth, setModalWidth] = useState<ModalWidth>('w-[85%]');

  // State lifted up from Configurator
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [dynamicContent, setDynamicContent] = useState<DisplayContentOutput>(DEFAULT_CONTENT);
  
  // Use the persistent chat hook
  const { messages, sessionId, setMessages, clearChat } = usePersistentChat(isPersistenceEnabled);

  const configuratorKey = `${isPersistenceEnabled}-${isAgentModeEnabled}-${chatViewMode}-${sheetWidth}-${modalWidth}`;

  const openChat = (message: string | null) => {
    setInitialMessage(message);
    setIsChatOpen(true);
  };
  
  const handleSendMessage = useCallback(async (text: string, isHidden: boolean = false) => {
    if (!text.trim()) return;

    const userMessage: Message = { id: genId(), sender: 'user', text, isHidden };
    setMessages(prev => [...prev, userMessage]);
    setIsBotTyping(true);

    try {
      const { content, botResponseText, buttons, source } = await getResponse(sessionId, text, isAgentModeEnabled);
      
      const botMessage: Message = {
        id: genId(),
        sender: 'bot',
        text: botResponseText,
        buttons: buttons,
        shouldCaptureLead: content.shouldCaptureLead,
        source: source,
      };
      setMessages(prev => [...prev, botMessage]);
      setDynamicContent(content);
    } catch (error) {
      console.error("Impossibile ottenere una risposta:", error);
      const errorMessage: Message = {
        id: genId(),
        sender: 'bot',
        text: 'Spiacenti, ho riscontrato un errore. Riprova.',
        source: 'voiceflow',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsBotTyping(false);
    }
  }, [sessionId, setMessages, isAgentModeEnabled]);


  useEffect(() => {
    const startConversation = async () => {
        if (isChatOpen) {
          if (initialMessage) {
              handleSendMessage(initialMessage, true);
              setInitialMessage(null); 
          } 
          else if (messages.length === 0) {
              // This is the initial "welcome" message. It should bypass Genkit.
              setIsBotTyping(true);
              try {
                // We force agent mode to false for the very first message.
                const { content, botResponseText, buttons, source } = await getResponse(sessionId, 'start_conversation', false);
                const botMessage: Message = {
                    id: genId(),
                    sender: 'bot',
                    text: botResponseText,
                    buttons: buttons,
                    shouldCaptureLead: content.shouldCaptureLead,
                    source: source,
                };
                setMessages(prev => [...prev, botMessage]);
                setDynamicContent(content);
              } catch (error) {
                  console.error("Impossibile ottenere una risposta:", error);
                  const errorMessage: Message = {
                    id: genId(),
                    sender: 'bot',
                    text: 'Spiacenti, ho riscontrato un errore. Riprova.',
                    source: 'voiceflow',
                  };
                  setMessages(prev => [...prev, errorMessage]);
              } finally {
                  setIsBotTyping(false);
              }
          }
        }
    };
    startConversation();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isChatOpen, initialMessage, messages.length]);


  const handleSolutionClick = (solutionTitle: string) => {
    openChat(`Vorrei maggiori informazioni sulla soluzione: ${solutionTitle}`);
  };
  
  const handleSupportClick = () => {
    openChat('Ho bisogno di assistenza tecnica');
  }
  
  const handleConfiguratorClick = () => {
    openChat(null);
  }

  const handleAdvantageClick = (advantageTitle: string) => {
    openChat(`Potresti darmi più dettagli sul vantaggio "${advantageTitle}"?`);
  };
  
  const handleClearChat = () => {
    clearChat();
    // Also reset the dynamic content to the default welcome state
    setDynamicContent(DEFAULT_CONTENT);
  };

  const ChatContainer = chatViewMode === 'modal' ? Dialog : Sheet;
  const ChatContent = chatViewMode === 'modal' ? DialogContent : SheetContent;

  const onOpenChange = (isOpen: boolean) => {
    setIsChatOpen(isOpen);
    if (!isOpen) {
      setInitialMessage(null);
    }
  };

  const showMainPageDynamicContent = isAgentModeEnabled && dynamicContent.mainPageContent;

  return (
    <main className="bg-white">
      <div className="fixed bottom-4 right-4 z-[60]">
        <AlertDialog>
          <Popover>
              <PopoverTrigger asChild>
                  <Button size="lg" className="rounded-full shadow-lg">
                      <Settings className="mr-2" />
                      Opzioni Assistente
                  </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="end">
                  <div className="grid gap-4">
                      <div className="space-y-2">
                          <h4 className="font-medium leading-none">Impostazioni</h4>
                          <p className="text-sm text-muted-foreground">
                              Personalizza la tua esperienza.
                          </p>
                      </div>
                      <div className="grid gap-2">
                           <div className="flex items-center justify-between">
                              <Label htmlFor="view-mode-switch" className="flex items-center gap-2">
                                <PanelRight size={16}/> Vista
                              </Label>
                              <Switch
                                  id="view-mode-switch"
                                  checked={chatViewMode === 'sheet'}
                                  onCheckedChange={(checked) => setChatViewMode(checked ? 'sheet' : 'modal')}
                              />
                          </div>
                           {chatViewMode === 'sheet' ? (
                                <div className="pl-8 space-y-2 pt-2">
                                    <Label className="text-xs text-muted-foreground">Larghezza Pannello</Label>
                                    <RadioGroup
                                        value={sheetWidth}
                                        onValueChange={(value) => setSheetWidth(value as SheetWidth)}
                                        className="flex gap-4"
                                    >
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="w-1/3" id="w-1/3" />
                                            <Label htmlFor="w-1/3" className="text-sm font-normal">33%</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="w-1/2" id="w-1/2" />
                                            <Label htmlFor="w-1/2" className="text-sm font-normal">50%</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="w-3/4" id="w-3/4" />
                                            <Label htmlFor="w-3/4" className="text-sm font-normal">75%</Label>
                                        </div>
                                    </RadioGroup>
                                </div>
                            ) : (
                                <div className="pl-8 space-y-2 pt-2">
                                    <Label className="text-xs text-muted-foreground">Larghezza Finestra</Label>
                                    <RadioGroup
                                        value={modalWidth}
                                        onValueChange={(value) => setModalWidth(value as ModalWidth)}
                                        className="flex gap-4"
                                    >
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="w-[85%]" id="w-85" />
                                            <Label htmlFor="w-85" className="text-sm font-normal">85%</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="w-[90%]" id="w-90" />
                                            <Label htmlFor="w-90" className="text-sm font-normal">90%</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="w-full" id="w-100" />
                                            <Label htmlFor="w-100" className="text-sm font-normal">100%</Label>
                                        </div>
                                    </RadioGroup>
                                </div>
                            )}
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
                          <div className="flex items-center justify-between">
                               <Label htmlFor="agent-mode-switch" className="flex items-center gap-2">
                                <Bot size={16} /> Agente Interattivo
                              </Label>
                              <Switch
                                  id="agent-mode-switch"
                                  checked={isAgentModeEnabled}
                                  onCheckedChange={setIsAgentModeEnabled}
                              />
                          </div>
                          <div className="pt-2">
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" className="w-full">
                                    <Trash2 size={16} className="mr-2" />
                                    Svuota Chat
                                </Button>
                            </AlertDialogTrigger>
                          </div>
                      </div>
                  </div>
              </PopoverContent>
          </Popover>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Sei sicuro?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Questa azione cancellerà in modo permanente la cronologia della conversazione corrente. Non potrai annullare questa operazione.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                  <AlertDialogCancel>Annulla</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearChat}>Continua</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <section className="text-center py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold font-headline text-gray-800">Scopri le soluzioni Alumotion</h1>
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

      {showMainPageDynamicContent && <MainPageDynamicContent content={dynamicContent.mainPageContent!} />}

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

      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <SolutionCategory title="Plug & Play" solutions={solutions.plugAndPlay} onSolutionClick={handleSolutionClick} />
          <div className="mt-20">
            <SolutionCategory title="Non Plug & Play" solutions={solutions.nonPlugAndPlay} onSolutionClick={handleSolutionClick} />
          </div>
           <div className="mt-20">
            <SolutionCategory title="Altre Soluzioni" solutions={solutions.other} onSolutionClick={handleSolutionClick} />
          </div>
        </div>
      </section>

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
            className={cn(
                'p-0 border-0',
                chatViewMode === 'modal' ? cn('h-[90vh] max-w-none', modalWidth) : cn('h-full', sheetWidth),
                'flex flex-col' 
            )}
            side="right"
        >
           <DialogTitle className="sr-only">Configuratore Conversazionale Alumotion</DialogTitle>
           <DialogDescription className="sr-only">
             Un pannello per interagire con un assistente chatbot per configurare soluzioni di automazione industriale.
           </DialogDescription>
           <Configurator 
              key={configuratorKey}
              messages={messages}
              onSendMessage={handleSendMessage}
              isBotTyping={isBotTyping}
              displayContent={dynamicContent}
            />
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

function MainPageDynamicContent({ content }: { content: string }) {
  return (
    <section className="py-10 bg-gray-100 animate-fade-in">
        <div className="container mx-auto px-4">
             <Card className="shadow-xl rounded-2xl border-border/50">
                <CardContent className="p-8">
                   <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: content }} />
                </CardContent>
            </Card>
        </div>
    </section>
  )
}
