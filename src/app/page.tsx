'use client'
import { Configurator } from "@/components/configurator";
import type { Slide } from "@/lib/types";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { useRef } from "react";

const ALL_SOLUTIONS: Slide[] = [
  { image: 'https://placehold.co/600x400.png', title: 'Robotica e Movimentazione', description: 'Soluzioni avanzate per la movimentazione e l\'assemblaggio dei materiali.', hint: 'robotics handling' },
  { image: 'https://placehold.co/600x400.png', title: 'Sistemi di Movimentazione Lineare', description: 'Precisione e velocità con i nostri attuatori e guide lineari.', hint: 'linear motion' },
  { image: 'https://placehold.co/600x400.png', title: 'Sistemi di Trasporto', description: 'Trasporto flessibile ed efficiente per qualsiasi linea di produzione.', hint: 'conveyor systems' },
  { image: 'https://placehold.co/600x400.png', title: 'Protezioni per Macchinari', description: 'Soluzioni di sicurezza per proteggere il personale e le attrezzature.', hint: 'machine guarding' },
];

export default function Home() {
  const configuratorRef = useRef<{ handleSendMessage: (text: string) => void }>(null);

  const handleSolutionClick = (solutionTitle: string) => {
    if (configuratorRef.current) {
      configuratorRef.current.handleSendMessage(`Vorrei saperne di più su ${solutionTitle}`);
    }
  };

  return (
    <main className="container mx-auto p-4 md:p-8">
      <section className="mb-12">
        <h2 className="text-3xl font-bold text-center mb-8 font-headline">Le Nostre Soluzioni</h2>
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full max-w-5xl mx-auto"
        >
          <CarouselContent>
            {ALL_SOLUTIONS.map((solution, index) => (
              <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                <div className="p-1 h-full">
                  <Card 
                    className="overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300 h-full flex flex-col cursor-pointer"
                    onClick={() => handleSolutionClick(solution.title)}
                  >
                    <div className="relative aspect-[4/3]">
                      <Image src={solution.image} alt={solution.title} fill objectFit="cover" data-ai-hint={solution.hint} />
                    </div>
                    <CardContent className="p-4 flex-grow">
                      <CardTitle className="font-headline text-lg mb-1">{solution.title}</CardTitle>
                      <CardDescription className="text-sm">{solution.description}</CardDescription>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="ml-12" />
          <CarouselNext className="mr-12" />
        </Carousel>
      </section>
      <Configurator ref={configuratorRef} />
    </main>
  );
}
