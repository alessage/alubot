'use client'
import { Configurator } from "@/components/configurator";
import type { Slide } from "@/lib/types";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { useRef } from "react";

const ALL_SOLUTIONS: Slide[] = [
  { image: 'https://placehold.co/600x400.png', title: 'Robotics & Handling', description: 'Advanced solutions for material handling and assembly.', hint: 'robotics handling' },
  { image: 'https://placehold.co/600x400.png', title: 'Linear Motion Systems', description: 'Precision and speed with our linear actuators and guides.', hint: 'linear motion' },
  { image: 'https://placehold.co/600x400.png', title: 'Conveyor Systems', description: 'Flexible and efficient transport for any production line.', hint: 'conveyor systems' },
  { image: 'https://placehold.co/600x400.png', title: 'Machine Guarding', description: 'Safety solutions to protect your personnel and equipment.', hint: 'machine guarding' },
];

export default function Home() {
  const configuratorRef = useRef<{ handleSendMessage: (text: string) => void }>(null);

  const handleSolutionClick = (solutionTitle: string) => {
    if (configuratorRef.current) {
      configuratorRef.current.handleSendMessage(`Tell me more about ${solutionTitle}`);
    }
  };

  return (
    <main className="container mx-auto p-4 md:p-8">
      <section className="mb-12">
        <h2 className="text-3xl font-bold text-center mb-8 font-headline">Our Solutions</h2>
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
